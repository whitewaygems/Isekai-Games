# World Pack Schema — Living World Engine 2.0 (`ONE LIFE, TWO WORLDS`)

This document defines the declarative **World Pack** specification (`WorldPackDefinition`) in `src/engine2/types.ts` and `src/engine2/packs/WorldAndContentPacks.ts`, showing how **World A: Isekai** and **World B: Hunter** are isolated by data rather than hard-coded Kernel branches, and how **World 3+** (e.g., Sci-Fi Space Frontier, Cultivation Jianghu, Steampunk Empire) can be registered without modifying `SimulationKernel2`.

---

## 1. `WorldPackDefinition` Schema

```ts
export interface WorldRuleProvider {
  usesFirstGateTimeline: boolean;
  age12MilestoneMode: 'ISEKAI_BLESSING_AND_TALENT' | 'HUNTER_GATE_AND_AWAKENING' | 'CUSTOM';
  allowsPreAge12SupernaturalPower: boolean;
  defaultStartingCurrencyTh: string;
  defaultNamingCultures: string[];
  powerSystemLabelTh: string;
}

export interface WorldPackDefinition {
  id: string;                        // Unique stable World Pack ID (e.g. 'world_pack_isekai_v2')
  worldType: WorldType | string;     // 'isekai' | 'hunter' | custom world key
  version: string;                   // SemVer (e.g. '2.0.0')
  nameTh: string;                    // Thai world display name
  descriptionTh: string;             // Thai lore & gameplay overview
  worldRules: WorldRuleProvider;     // Authoritative world rules queried by Kernel & Director
  defaultRegions: WorldPackRegionSeed[];
  defaultResources: ResourceDefinition[];
  defaultTechnologies: TechnologyProjectDefinition[];
  defaultOrganizations: Array<{
    typeId: string;
    nameTh: string;
    governanceModel: OrgGovernanceModel;
    ownershipGrantsManagement: boolean;
  }>;
  mainStoryArcId: string;            // Root autonomous main story arc ID
}
```

---

## 2. Built-In World Packs

### 2.1 `ISEKAI_WORLD_PACK` (`world_pack_isekai_v2`)
- **`worldType`**: `'isekai'`
- **`worldRules`**:
  - `usesFirstGateTimeline`: `false`
  - `age12MilestoneMode`: `'ISEKAI_BLESSING_AND_TALENT'`
  - `allowsPreAge12SupernaturalPower`: `false`
  - `defaultStartingCurrencyTh`: `'เหรียญทอง'`
  - `defaultNamingCultures`: `['FANTASY_WEST', 'ELVEN_HIGH', 'DWARVEN_CLAN', 'BEASTKIN_TRIBE', 'ISEKAI_EAST']`
  - `powerSystemLabelTh`: `'พรแห่งทวยเทพและมานา'`
- **Default Regions**: นครหลวงเอลโดรา, เมืองท่าซิลเวอร์เบย์, ป้อมปราการชายแดนอาคาเดีย, หอคอยจอมเวทออเรเลีย
- **Default Resources**: ข้าวสาลีและเสบียง (`res_food`), แร่เหล็กและโลหะ (`res_iron`), คริสตัลมานา (`res_mana_crystal`), สินค้าหัตถกรรม (`res_goods`), สมุนไพรปรุงยา (`res_herbs`)
- **Main Story Arc**: `main_story_isekai_crystal_crown` (4 autonomous stages advancing independently of player participation)

### 2.2 `HUNTER_WORLD_PACK` (`world_pack_hunter_v2`)
- **`worldType`**: `'hunter'`
- **`worldRules`**:
  - `usesFirstGateTimeline`: `true` (First Gate opens ONCE per world; post-gate children never re-trigger First Gate)
  - `age12MilestoneMode`: `'HUNTER_GATE_AND_AWAKENING'`
  - `allowsPreAge12SupernaturalPower`: `false`
  - `defaultStartingCurrencyTh`: `'เครดิต'`
  - `defaultNamingCultures`: `['THAI', 'JAPANESE', 'KOREAN', 'WESTERN', 'CHINESE']`
  - `powerSystemLabelTh`: `'การตื่นรู้พลังฮันเตอร์และอีเธอร์'`
- **Default Regions**: มหานครนีโอ-แบงค็อก, มหานครนีโอ-แบงค็อก (เขตศูนย์กลาง), เขตอุตสาหกรรมตะวันออก, เมืองท่าชายฝั่งใต้
- **Default Resources**: เสบียงอาหารยุคใหม่ (`res_food`), โลหะผสมอุตสาหกรรม (`res_iron`), แกนผลึกมอนสเตอร์ (`res_mana_crystal`), อุปกรณ์อิเล็กทรอนิกส์และเกียร์ (`res_goods`), เวชภัณฑ์ฟื้นฟู (`res_herbs`)
- **Main Story Arc**: `main_story_hunter_rift_horizon` (4 autonomous stages)

---

## 3. Adding World 3+ Without Editing Core Kernel

1. Author a `WorldPackDefinition` object with unique `id`, `worldType`, `worldRules`, starter regions, resources, tech tree, organizations, and main story arc ID.
2. Register it at startup via `WorldAndContentPackRegistry.registerWorldPack(myWorldPack)`.
3. Author matching `ContentPackDefinition` packs scoped to `worldScope: myWorldPack.worldType` and register via `WorldAndContentPackRegistry.registerContentPack(pack)`.
4. `MultiScaleWorldEngine2`, `GameDirector2`, and `SimulationKernel2` query `WorldAndContentPackRegistry.getWorldPackByType(worldType)` directly — **zero edits to `SimulationKernel2` required**.
