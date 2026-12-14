# CAREER BALANCE & VERIFICATION TEST REPORT — PHASE 11.4
**Test Suites Executed:**
1. `npx tsx src/tests/phase114AdvancedCareerTests.ts` — **65 / 65 PASSED (0 FAILED)**
2. `npx tsx src/tests/hotfix1131MilestonePauseTests.ts` — **24 / 24 PASSED (0 FAILED)**

---

## 1. 50 Required Career Regression Tests (`TEST 01` – `TEST 50`)
- **Result:** **50 / 50 PASSED**
- **Key Verified Guarantees:**
  - **Age & Era Enforcement (`TEST 01`–`TEST 05`, `TEST 48`, `TEST 49`):** Children `< 12` and youth `< 15` (180 months) cannot enter adult careers; pre-First-Gate Hunter society remains 100% civilian with `0` post-gate careers; Hunter combat roles strictly require Awakening + active Hunter License; Non-Awakened characters enter support/research/engineering/admin Hunter careers cleanly.
  - **Labor Market & Ledger Integrity (`TEST 06`–`TEST 09`, `TEST 20`, `TEST 44`):** Vacancies require open slots and positive employer budget; salary pays exactly once per month (`12000 -> 12257`, duplicate call stays `12257`); depleted employer budgets create `unpaidArrears = 257` instead of fabricating money; dissolved employers auto-terminate contracts; independent practice cashflow (`800 -> 1019`) stays isolated from personal money (`11200 -> 11200`) until explicit owner dividend draw (`+250`).
  - **Progression, Projects & Portfolios (`TEST 10`–`TEST 19`, `TEST 21`–`TEST 23`, `TEST 40`–`TEST 43`):** Qualification exams verify prerequisites and deduct fees; expired licenses block restricted vacancies; specialization trees require parent nodes + mastery + experience; mastery alone (`95`) never auto-promotes without verified portfolio and qualification; projects progress ONLY on contributor actions (`10% -> 10%` passive tick -> `41%` contributor action); crafting forges real `EquipmentItem` (`powerBonus = 116` at quality `83`); teaching improves student NPC power (`10 -> 21`) and knowledge; portfolios distinguish `SOLO_CREATOR` vs `LEAD_CREATOR` and never duplicate; scoped reputation updates target domain (`alchemyRep = 35`) with `0` leakage to unrelated domains.
  - **Innovation, Legacy, Multi-Career & Narrative (`TEST 24`–`TEST 39`):** Cross-profession innovation requires mastery in both families; knowledge transfer caps `maxTransferableMastery <= 65` over 4 study months; generational inheritance transfers manuals/practice with `heirCombatMastery = 0`; multi-career allocation strictly enforces `<= 100%` (`95%` accepted, `+20%` rejected) and cannot be reset on career switch; career failure opens 3 concrete recovery paths while keeping character alive; retirement pays tenure-backed pension (`167`) + advisory stipend (`64`); autonomous NPCs compete fairly (`playerScore=42` vs `npcScore=118`); 36 story arcs and 240 storylets pass the 14-Rule Compiler (`errors = 0`); read models are 100% read-only (`rev 1->1`, `rng 11435->11435`); deterministic replay produces identical state hashes; failed commands leave zero partial mutation.
  - **Hotfix 10.5.1, Hotfix 11.3.1 & Performance (`TEST 45`–`TEST 50`):** Childhood pacing max `<= 1` event/month; Age 12 Isekai Blessing & Hunter Awakening/First Gate popups lock time (`PAUSED_BY_MILESTONE`) with `0` tick slip; average monthly career tick is **`0.039 ms/month`** (60 months in `2.4 ms`, `< 12 ms` budget).

---

## 2. 8 Functional Vertical Slices (`SLICE 01` – `SLICE 08`)

| Slice | Journey Verified | Actual Outcome | Status |
| :--- | :--- | :--- | :---: |
| `SLICE 01` | Common World Scholar/Educator | Teaching License -> Curriculum Project (`COMPLETED`) -> Manual Authored -> Promoted to Senior Teacher | **PASS** |
| `SLICE 02` | Common World Physician & Clinic | Nursing Cert -> Medical License -> Physician Career -> Regional Clinic Founded | **PASS** |
| `SLICE 03` | Isekai Alchemist & Runesmith Masterwork | Forged Runic Blade (`quality 78`) + Alchemical Tempering Alloy Innovation + 2 Portfolios | **PASS** |
| `SLICE 04` | Isekai Adventurer to Civic Advisor | Bronze Tag -> Dungeon Mapping -> Promoted -> Post-Retirement Civic Advisor (`pension=77`) | **PASS** |
| `SLICE 05` | Hunter Combat Raider & Commander | Hunter License -> Vanguard Striker -> Gate Sweep Project -> Promoted to Senior Assault Specialist | **PASS** |
| `SLICE 06` | Hunter Non-Awakened Analyst & Innovation | Unawakened Gate Wave Analyst -> Frequency Model Project -> Tactical HUD Helmet Innovation | **PASS** |
| `SLICE 07` | Midlife Career Reinvention | Civil Engineer (`mastery 65`) -> Physician (`mastery 55`) -> Biomedical Prosthetics Innovation | **PASS** |
| `SLICE 08` | Multi-Generational Professional Dynasty | Ancestor (`mastery 85`) -> Heir Inherits Practice & Manual -> 4-Month Study (`heirMastery=47`) | **PASS** |

---

## 3. 5 Counterfactual Balance Tests (`CASE A` – `CASE E`)

| Case | Comparison | Measured Metrics | Verdict |
| :--- | :--- | :--- | :---: |
| `CASE A` | Dedicated Specialist vs Passive Worker | Specialist: `mastery=66, auth=55, portfolio=69` vs Passive: `mastery=29, auth=32, portfolio=0` | **PASS** |
| `CASE B` | Single-Profession Master (`88`) vs Cross-Profession Innovator (`55/55`) | Single Master cannot unlock cross-domain innovation (`false`); Cross Innovator unlocks it (`true`) | **PASS** |
| `CASE C` | Salaried Employee vs Independent Entrepreneur | Salaried: `monthly=398` (stable) vs Entrepreneur: `practiceCash=1186, clients=18` (capital risk + scaling) | **PASS** |
| `CASE D` | Frontline Combat Hunter vs Non-Awakened Mana Scientist | Combat Hunter (`HUNTER_LOOP`, `portfolio=69`) vs Non-Awakened Scientist (`RESEARCH_LOOP`, `portfolio=75`) | **PASS** |
| `CASE E` | First-Gen Pioneer vs Second-Gen Heir With Manuals | Pioneer start `10`; Heir before study `0` (zero free mastery); Heir after 2 months study `24` (`< ancestor 85`) | **PASS** |

---

## 4. 1,000-Life Mass Career Simulation (`MASS-1000`)
- **Sample Size:** 1,000 adult career lives (500 Isekai + 500 Hunter), 4 monthly career ticks each (`4,000` simulated career-months).
- **Coverage:** `33 / 33` Occupation Families entered (**100%**); `100 / 100` Career Definitions entered (**100%**).
- **Invariant Checks:**
  - `childViolations`: **0**
  - `preGateViolations`: **0**
  - `ledgerErrors`: **0**
  - `portfolioIntegrityErrors`: **0**
  - `runtimeExceptions`: **0**

---

## 5. 400-Run Childhood & Blessing Popup 60-Second Time Lock Regression Gate (`GATE-400`)
- **Sample Size:** 400 runs (200 Isekai + 200 Hunter) advancing from Month 143 -> Month 144 (Age 12) in `RUNNING` (Auto Play) mode.
- **Protocol:** Resolve Age 12 ceremony choice(s) into the Blocking Blessing/Awakening/First Gate Result Popup (`PAUSED_BY_MILESTONE`), fire **60 consecutive `advanceOneMonth()` scheduler attempts** (60-second read hold), verify `tick` and `ageMonths` remain frozen at `144`, then click confirm (`acknowledgeMilestonePresentation`) and verify clean resume to `RUNNING`.
- **Result:** **400 / 400 PASSED** (`pauseLockFailures = 0`, `childhoodOverlapFailures = 0`).
- **Companion Hotfix 11.3.1 Suite (`hotfix1131MilestonePauseTests.ts`):** **24 / 24 PASSED**.
