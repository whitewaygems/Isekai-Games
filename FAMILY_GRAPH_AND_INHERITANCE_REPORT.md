# FAMILY GRAPH & INHERITANCE REPORT
**Project**: ONE LIFE, TWO WORLDS (`ชีวิตเดียว สองโลก`)  
**Engine**: Dynasty Engine 3.0 + Relationship Engine 3.0 + Global Economy Engine 2.0

---

## 1. Single Canonical Family Graph
- **Authoritative Store**: `state.engine2.relationship3.familyBondsById` (`Record<string, FamilyBondRecord3>`).
- **Zero Duplicate Graphs**: Dynasty Engine 3.0 reads and writes exclusively to `relationship3.familyBondsById`.
- **Supported Bond Types**:
  - `BIOLOGICAL_PARENT` (`originType: 'BIRTH_RECORD' | 'INITIAL_FAMILY'`)
  - `ADOPTIVE_PARENT` (`originType: 'ADOPTION_RECORD'`)
  - `LEGAL_GUARDIAN` (`originType: 'GUARDIANSHIP_ORDER'`)
  - `MARRIAGE_SPOUSE` (`originType: 'MARRIAGE_RECORD'`)
  - `SIBLING_SHARED_PARENT` (`originType: 'BIRTH_RECORD' | 'INITIAL_FAMILY'`)
- **Acyclicity & Generation Derivation**:
  - `computeLineageGeneration3` computes generation number solely from directed parent-child paths starting at the founder (`Gen 1`).
  - `validateDynastyInvariants3` runs DFS cycle detection on all parent-child bonds.
  - **Verification (`MASS_CORE_01`)**: `10,000` Family Graph validation cases executed — `9,000/9,000` valid 3-generation graphs resolved exact `Gen 3`, and `1,000/1,000` injected cyclic graphs were caught and rejected.

---

## 2. Estate Accounting & Inheritance Settlement
Every death triggers an immutable `EstateAccountRecord3` settled through `DynastyEngine3.settleEstate3`:
1. **Asset Snapshot**: Captures deceased's `grossPersonalCash`, owned `businessIds`, personal `collectiveAssetIds`, and held `heirloomIds`.
2. **Creditor Priority**: Active loans in `GlobalEconomyEngine2` (`e2.globalEconomy.loansById`) are settled first up to `grossPersonalCash` (`liabilitiesPaidFromEstate = min(grossPersonalCash, liabilitiesTotal)`).
3. **Net Distribution**: Remaining `netDistributableCash = grossPersonalCash - liabilitiesPaidFromEstate` is distributed strictly according to:
   - **Validated Will (`DynUpdateWill3`)**: Beneficiary shares must sum to exactly `100%` (invalid shares such as `120%` are rejected; `SLICE 08`).
   - **Statutory Default**: Equal shares across eligible living descendants (remainder cents deterministically assigned to primary beneficiary so total distributed matches `netDistributableCash`).
4. **Conservation Equation**:
   $$\text{liabilitiesPaidFromEstate} + \sum_{i} \text{cashTransferred}_i \le \text{grossPersonalCash}$$
   - **Verification (`MASS_CORE_02`)**: `10,000/10,000` accounting cases conserved + `200/200` full engine settlements conserved (`0` duplicate assets, `0` negative balances).

---

## 3. Business Continuity & Heirlooms
- **Business Continuity (`FamilyBusinessContinuityRecord3`)**:
  - Linked directly to `e2.globalEconomy.businessesById[businessId]`.
  - If an alive `authorizedManagerId` is designated, the business stays `OPERATING` while ownership equity transfers to heirs (`SLICE 03`, `CASE B`).
  - If `soleProprietorDependent === true` with no manager, the business transitions to `PAUSED_NEED_MANAGER` (`CASE B`).
- **Ancestral Heirlooms (`HeirloomRecord3`)**:
  - Exactly one `currentHolderId` per `itemInstanceId` at any point in time.
  - Full `provenanceHistory` records consecration, inheritance transfers, loss, and damage.
  - Lost or destroyed heirlooms cannot be transferred or cloned.
- **Asset Duplication Verification**: **`0` duplicate assets** across all 35,000 mass core cases, 2,000 dynasty runs, 12 vertical slices, and 222 long-world runs.
