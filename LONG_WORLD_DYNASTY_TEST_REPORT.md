# LONG-WORLD DYNASTY TEST REPORT
**Project**: ONE LIFE, TWO WORLDS (`ชีวิตเดียว สองโลก`)  
**Test Suite**: `src/tests/phase119DynastyTests.ts` (`--part=mass-core`, `--part=mass-isekai`, `--part=mass-hunter`, `--part=long`, `--part=childhood-isekai`, `--part=childhood-hunter`, `--part=age12-lock`)

---

## 1. Mass Core Verification (35,000 Cases — `33,119 ms`)
| Suite | Cases | Result | Key Measured Metrics |
| :--- | :---: | :---: | :--- |
| `MASS_CORE_01` Family Graph Validation | 10,000 | **PASS** | `9,000/9,000` valid Gen-3 acyclic graphs; `1,000/1,000` injected cycles caught |
| `MASS_CORE_02` Estate Accounting | 10,000 (+200 engine) | **PASS** | `10,000/10,000` conserved; `200/200` engine settlements conserved; `0` duplicate assets |
| `MASS_CORE_03` Successor Eligibility | 5,000 | **PASS** | `5,000/5,000` exact verdicts (living child/grandchild vs deceased/spouse/stranger) |
| `MASS_CORE_04` Character Transfer | 5,000 | **PASS** | `250/250` transfers with `WorldMonthDelta=0`; `2,500/2,500` idempotent replays; `2,250/2,250` stale sessions rejected |
| `MASS_CORE_05` Knowledge Transfer | 5,000 | **PASS** | `2,500/2,500` unauthorized denied; `2,500/2,500` gradual study; `0` free mastery |

---

## 2. World Dynasty Mass Simulation (2,000 Multi-Generation Runs)
| Metric | Isekai (1,000 runs) | Hunter (1,000 runs) |
| :--- | :---: | :---: |
| Seed Range | `710000`–`710999` | `810000`–`810999` |
| Elapsed Time | `72,333 ms` | `88,147 ms` |
| Valid Successor Rate | `72.9%` (`729/1,000`) | `74.4%` (`744/1,000`) |
| Natural Dynasty Endings | `807` (`80.7%`) | `785` (`78.5%`) |
| Average Generation Count | `3.08` (max `6`) | `3.20` (max `6`) |
| Generation Distribution | `G1:271, G2:219, G3:133, G4:104, G5:80, G6:193` | `G1:256, G2:188, G3:154, G4:121, G5:66, G6:215` |
| Knowledge Preserved Runs | `600/1,000` | `601/1,000` |
| Career Diversity | `8` distinct roles | `8` distinct roles |
| Wealth Bounds | `0` – `134,320` | `0` – `105,487` |
| Max Bounded Potential Offsets | `phys=5, learn=5` | `phys=5, learn=5` |
| Integrity / Asset / Identity / Ref Violations | **`0 / 0 / 0 / 0`** | **`0 / 0 / 0 / 0`** |

---

## 3. Long-World Stress Benchmarks (10y..1,000y + 5,000y)
| Benchmark | Runs & Scope | Avg Tick | Max Tree Query | Max Save Size | Generations / Compaction | Result |
| :--- | :--- | :---: | :---: | :---: | :--- | :---: |
| `LONG_STANDARD_200` | 200 runs (100/world across 10y, 50y, 100y; seeds `910000..910099`, `920000..920099`) | `0.0170 ms` | `0.753 ms` | `2,360.5 KB` | `86` natural endings, `0` violations | **PASS** |
| `LONG_1000Y` | 20 runs (10/world across 300y, 500y, 1,000y; seeds `930000..930009`, `940000..940009`) | `0.0534 ms` | `0.488 ms` | `2,559.4 KB` | Max `20` generations, Max `6` Cold century buckets, `0` violations | **PASS** |
| `LONG_EXTENDED_5000Y` (Isekai) | 5,000 years (`60,000` ticks), seed `911901` (`604 ms`) | `0.0086 ms` | `0.142 ms` | `2,334.5 KB` | `2` gens (natural ending), `46` hot records, `0` violations | **PASS** |
| `LONG_EXTENDED_5000Y` (Hunter) | 5,000 years (`60,000` ticks), seed `911901` (`692 ms`) | `0.0101 ms` | `0.092 ms` | `2,282.6 KB` | `2` gens (natural ending), `46` hot records, `0` violations | **PASS** |

---

## 4. Childhood (400 Runs) & Age 12 Blessing 60s Lock Release Gate
| Gate | Runs / Duration | Measured Output | Result |
| :--- | :--- | :--- | :---: |
| `CHILDHOOD_200_ISEKAI` | 200 runs (`610000..610199`, `202,666 ms`) | `avgPopups=13.16`, `dupBlessing=0`, `dupAwake=0`, `dupFirstGate=0`, `premature=0`, `invalidAge=0` | **PASS** |
| `CHILDHOOD_200_HUNTER` | 200 runs (`620000..620199`, `221,109 ms`) | `avgPopups=14.70`, `dupBlessing=0`, `dupAwake=0`, `dupFirstGate=0`, `premature=0`, `invalidAge=0` | **PASS** |
| `CRITICAL_AGE12_BLESSING_60S_LOCK_AUTO_X10` | 60s hold (`600` tick attempts) @ Auto x10 | `WorldMonthDelta=0`, `AgeDelta=0`, `Ticks=0`, `FamilyProgress=0`, `EstateProgress=0`, `Interruptions=0`, `Resume=RUNNING` | **PASS** |
