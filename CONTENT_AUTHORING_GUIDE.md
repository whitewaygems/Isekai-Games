# Content Authoring Guide — Living World Engine 2.0 (`ONE LIFE, TWO WORLDS`)

This guide explains how designers and developers author, validate, inspect, and register new versioned **Content Packs** (Careers, Organizations, Skill Components, Resources, Regions, Procedural Storylets, and Cultural Naming Profiles) **without modifying the Core Simulation Kernel**.

---

## 1. Authoring Principles

1. **Data-Driven Only — No Runtime Scripts**: Never embed executable code (`eval`, `new Function`, `=>`, `<script>`) in content pack definitions. Every skill component, action, or storylet references a pre-registered deterministic handler ID.
2. **Pure Thai Localization Required**: All player-facing labels (`titleTh`, `descriptionTh`, `labelTh`, `nameTh`, `outcomeSummaryTh`) must be authored in natural Thai and contain no unresolved placeholder tokens or foreign CJK artifacts.
3. **Age & Timeline Respect**:
   - Childhood protection (`ageMonths < 144`) strictly forbids supernatural blessings/awakening powers and adult career/combat scenarios.
   - Hunter World content must distinguish Pre-First-Gate (`!firstGateOpened`) from Post-First-Gate (`firstGateOpened === true`).
4. **Semantic Anti-Repetition**: Every storylet MUST specify a distinct `semanticFamily` and `cooldownMonths` so players never see semantically identical popups back-to-back.

---

## 2. Content Pack Schema (`ContentPackDefinition`)

Defined in `src/engine2/types.ts` and validated by `WorldAndContentPackRegistry.validateContentPack()` in `src/engine2/packs/WorldAndContentPacks.ts`:

```ts
const myExpansionPack: ContentPackDefinition = {
  packId: 'exp_starlight_v1',
  schemaVersion: '2.0.0',
  contentVersion: '1.0.0',
  category: 'story',            // 'career' | 'organization' | 'skill' | 'story' | 'culture' | 'region' | 'event'
  worldScope: 'common',         // 'isekai' | 'hunter' | 'common'
  dependencies: [],             // Optional packIds required before registration
  localization: {
    titleTh: 'แพ็กหอดูดาวและดาราศาสตร์',
    descriptionTh: 'เพิ่มอาชีพนักทำแผนที่ดาราศาสตร์ ภาคีหอดูดาว และโครงเรื่องสำรวจท้องฟ้า'
  },
  careers: [
    { id: 'car_astro_cartographer', nameTh: 'นักทำแผนที่ดาราศาสตร์', minAgeYears: 18, baseSalary: 140 }
  ],
  organizationTypes: [
    { typeId: 'observatory_order', nameTh: 'ภาคีหอดูดาว', governanceModel: 'COUNCIL', ownershipGrantsManagement: false }
  ],
  skillComponents: [
    {
      componentId: 'comp_starlight_pulse',
      slot: 'EFFECT',
      domain: 'Perception',
      labelTh: 'คลื่นแสงดาราตรวจจับพื้นที่',
      powerBudgetWeight: 25,
      effectHandlerId: 'effect_scan_area',
      maxStackCount: 2          // Must be <= 5 to prevent infinite stacking
    }
  ],
  resources: [
    { id: 'res_star_quartz', nameTh: 'ควอตซ์ดารา', category: 'arcane', basePrice: 110, worldTypes: ['isekai', 'hunter'] }
  ],
  regions: [
    { locationId: 'loc_starlight_peak', nameTh: 'ยอดเขาดารา', regionKey: 'starlight', safetyRating: 75, services: ['observatory', 'market'] }
  ],
  storylets: [
    {
      scenarioId: 'stl_dev_observatory',
      version: '1.0',
      worldScope: 'common',
      minAgeMonths: 180,
      maxAgeMonths: 600,
      actorRoles: ['mentor'],
      requiredFacts: [],
      forbiddenFacts: [],
      situationType: 'astronomy',
      actorMotivations: ['สำรวจปรากฏการณ์ท้องฟ้า'],
      conflictOrOpportunity: 'หอดูดาวเปิดรับผู้ช่วยบันทึกข้อมูล',
      availableActionIntents: [
        {
          intentId: 'assist_obs',
          labelTh: 'ช่วยบันทึกตำแหน่งดวงดาว',
          actionDefinitionId: 'act_study',
          statChanges: { int: 2, sense: 2 },
          outcomeSummaryTh: 'บันทึกข้อมูลดาราศาสตร์เสร็จสมบูรณ์',
          causalEffectType: 'OBSERVATORY_ASSISTED'
        }
      ],
      semanticFamily: 'astronomy_observation',
      presentationLevel: 'OPPORTUNITY',
      cooldownMonths: 24,
      titleTemplateTh: 'คำเชิญจากหอดูดาวแห่ง {cityName}',
      descriptionTemplateTh: '{npcName} ชวน {playerName} มาร่วมสังเกตการณ์ท้องฟ้า'
    }
  ],
  cultureProfiles: [
    {
      cultureId: 'cul_starlight_highland',
      nameTh: 'วัฒนธรรมที่ราบสูงดารา',
      worldScope: 'isekai',
      givenNamesMale: ['เซเรน', 'อัลแตร์'],
      givenNamesFemale: ['ไลรา', 'เวกา'],
      familyNames: ['แอสตราลิส', 'โซลเวน']
    }
  ]
};
```

---

## 3. Strict Content Compiler Validator Rules

Calling `WorldAndContentPackRegistry.registerContentPack(pack)` automatically runs `validateContentPack(pack)` and rejects invalid packs with typed error codes:

| Validation Check | Error Code | Rule |
|---|---|---|
| Pack Localization | `MISSING_LOCALIZATION` | `titleTh` and `descriptionTh` must be non-empty Thai strings. |
| Dependency Resolution | `MISSING_DEPENDENCY` | All listed `dependencies` must already be registered. |
| Script Injection Guard | `FORBIDDEN_SCRIPT_IN_COMPONENT` | Rejects `eval(`, `Function(`, `=>`, or script tokens in `effectHandlerId` or labels. |
| Stack Cap Guard | `UNSAFE_STACK_LIMIT` | Rejects any `skillComponent` with `maxStackCount > 5` or `< 1`. |
| Age Bounds Check | `INVALID_AGE_RANGE` | Rejects storylets where `minAgeMonths > maxAgeMonths` or `< 0`. |
| Semantic Family Guard | `MISSING_SEMANTIC_FAMILY` | Every storylet must declare a non-empty `semanticFamily`. |
| Culture Pool Guard | `EMPTY_CULTURE_POOL` | Every `cultureProfile` must supply male names, female names, and family names. |

---

## 4. Safe Power & Skill Component Composition

Custom skills are assembled from validated components via `MultiScaleWorldEngine2.validateSkillComponentComposition(components)`:
- Total `powerBudgetWeight` must not exceed `100`.
- Repeating any component beyond its `maxStackCount` fails with `INFINITE_STACKING_EXCEEDED:<componentId>`.
- Forbidden script strings fail with `FORBIDDEN_SCRIPT:<componentId>`.

---

## 5. Developer Authoring Eligibility Inspector

Content authors can test why a storylet is eligible or blocked against any live `GameState` using:

```ts
const report = WorldAndContentPackRegistry.inspectStoryletEligibility(state, storylet);
// {
//   scenarioId: 'stl_dev_observatory',
//   eligible: false,
//   reasons: ['AGE_OUT_OF_RANGE:72<180', 'MISSING_ACTOR_ROLE:mentor']
// }
```

This eliminates guesswork when debugging age gates, world scope mismatches, cooldowns, or actor role requirements.
