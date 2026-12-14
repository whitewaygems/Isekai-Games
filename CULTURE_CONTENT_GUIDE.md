# CULTURE & SOCIETY CONTENT GUIDE — PHASE 11.3
**System:** ONE LIFE, TWO WORLDS — Living World Engine 2.0 (`v2.3.0`)

---

## 1. Verified Implemented Content Inventory
All content packs are compiled and validated by `SocietyContentRegistry2.validateSocietyContent()` (`0` errors) and `compileAndValidateNarrativeContent()` (`0` errors across `360` total storylets and `60` total story arcs):

| Content Category | Source Module | Actual Implemented Count | World Breakdown |
| :--- | :--- | :---: | :--- |
| Regional Society Profiles | `SocietyContentPack.ts` (`REGIONAL_SOCIETY_PROFILES_12`) | **12** | 6 Isekai / 6 Hunter |
| Living Culture Profiles | `SocietyContentPack.ts` (`CULTURE_PROFILES_16`) | **16** | 8 Isekai / 8 Hunter |
| Language Profiles | `SocietyContentPack.ts` (`LANGUAGE_PROFILES_8`) | **8** | 4 Isekai / 4 Hunter |
| Social Norm Definitions | `SocietyContentPack.ts` (`SOCIAL_NORM_DEFINITIONS_12`) | **12** | Common & World-Scoped |
| Cultural Practices | `SocietyContentPack.ts` (`CULTURAL_PRACTICES_40`) | **40** | 12 Common / 14 Isekai / 14 Hunter |
| Festival Definitions | `SocietyContentPack.ts` (`FESTIVAL_DEFINITIONS_24`) | **24** | 8 Common / 8 Isekai / 8 Hunter |
| Fictional Belief Systems | `SocietyContentPack.ts` (`BELIEF_DEFINITIONS_2`) | **6** | 3 Isekai / 3 Hunter (`grantsFreePower: false`) |
| Community Archetypes | `SocietyContentPack.ts` (`COMMUNITY_ARCHETYPES_24`) | **24** | 8 Common / 8 Isekai / 8 Hunter |
| Social Institution Types | `SocietyContentPack.ts` (`SOCIAL_INSTITUTION_TYPES_20`) | **20** | 8 Common / 6 Isekai / 6 Hunter |
| Social Mobility Pathways | `SocietyContentPack.ts` (`SOCIAL_MOBILITY_PATHWAYS_36`) | **36** | 12 Common / 12 Isekai / 12 Hunter |
| Community Project Templates | `SocietyContentPack.ts` (`COMMUNITY_PROJECT_TEMPLATES_30`) | **30** | 10 Common / 10 Isekai / 10 Hunter |
| Social Storylet Archetypes | `SocietyNarrativePack.ts` (`SOCIAL_STORYLET_ARCHETYPES_180`) | **180** | 60 Common / 60 Isekai / 60 Hunter |
| Long-Term Social Story Arcs | `SocietyNarrativePack.ts` (`SOCIAL_STORY_ARCS_24`) | **24** | 8 Common / 8 Isekai / 8 Hunter |

---

## 2. Cultural Naming & Non-CJK Discipline
Every culture profile binds to an explicit `namingProfileId` verified against `CulturalNamingEngine`:
- **Isekai Profiles:** `ISEKAI_SOLARIS`, `ISEKAI_ELVEN`, `ISEKAI_DWARVEN`, `ISEKAI_PORT`, `ISEKAI_FRONTIER`, `ISEKAI_MERCHANT`, `ISEKAI_BEASTKIN`, `ISEKAI_SCHOLAR`.
- **Hunter Profiles:** `HUNTER_THAI_URBAN`, `HUNTER_THAI_NORTH`, `HUNTER_THAI_ISAN`, `HUNTER_THAI_SOUTH`, `HUNTER_INTL_RESEARCH`, `HUNTER_CYBER_INDUSTRIAL`.
- **Zero CJK Leakage:** All generated names are verified to contain zero Chinese/Japanese/Korean characters and match Thai-localized cultural naming standards.
- **Multicultural Households:** Children with parents from two distinct cultures preserve both parent culture IDs (`parentCultureIds`), receive `isMulticulturalHousehold: true`, and gain authentic bilingual/bicultural familiarity without altering canonical `characterId`.

---

## 3. World Separation Rules
- **Isekai World:** Age 12 (`144` months) Blessing Ceremony and Talent Discovery remain strictly guarded; magic academies and guild halls respect regional availability and tuition/scholarship budgets.
- **Hunter World (Pre-First-Gate):** Zero Hunter associations, gate academies, or post-gate festivals exist before `world.firstGateOpened === true`. Childhood ages 0–12 remain grounded in modern civilian family, school, and community life.
- **Hunter World (Post-First-Gate):** Society transitions across 5 real stages (`PRE_FIRST_GATE -> INITIAL_SHOCK -> INSTITUTIONAL_EMERGENCY -> REGULATORY_FORMATION -> LONG_TERM_INTEGRATION`), unlocking new institutions and industries while preserving 34+ meaningful non-awakened civilian pathways.

---

## 4. Extending Content Without Editing the Kernel (Custom Mod Culture Packs)
Modders and content authors can register additional cultures, communities, institutions, practices, festivals, or mobility pathways at runtime via `SocietyContentRegistry2.registerCustomCulturePack`:

```ts
const res = SocietyContentRegistry2.registerCustomCulturePack({
  packId: 'my_custom_culture_pack',
  version: '1.0.0',
  cultures: [
    {
      cultureId: 'cult_mod_sky_island',
      worldScope: 'isekai',
      nameTh: 'วัฒนธรรมนครลอยฟ้า',
      historicalOriginsTh: 'ผู้ตั้งถิ่นฐานบนเกาะลอยฟ้าโบราณ',
      namingProfileId: 'ISEKAI_ELVEN',
      regionalAssociations: ['loc_reg_isekai_solaris'],
      languageProfileIds: ['lang_isekai_common'],
      socialNormIds: ['norm_education_priority'],
      traditionalPracticeIds: ['prac_isekai_01'],
      festivalDefinitionIds: ['fest_isekai_01'],
      coreValuesTh: ['การเรียนรู้', 'การแลกเปลี่ยนความรู้'],
      version: '1.0.0'
    }
  ]
});
```

Validation runs automatically before registration (`TEST 43`), rejecting invalid IDs, duplicate collisions, or belief definitions attempting to grant free supernatural power—requiring **zero changes** to `SimulationKernel2` or `LivingSocietyEngine2`.
