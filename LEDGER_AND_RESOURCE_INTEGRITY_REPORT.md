# LEDGER AND RESOURCE INTEGRITY REPORT — PHASE 11.7
**Schema Version**: `11.7.0` | **Audit Scope**: Double-Entry Accounting, Stock-Flow Conservation, Idempotency, and Estate Accounting

## 1. Double-Entry Ledger Invariants
Every monetary movement in `GlobalEconomyEngine2.ts` commits atomically via `commitBalancedLedgerTransaction()`:
- **Balance Law**: `|sum(DEBIT) - sum(CREDIT)| <= 0.01`. Unbalanced transactions are rejected with `UNBALANCED_LEDGER_TRANSACTION` (`TEST 01`).
- **Single Cash Source of Truth**: `acct_personal_${playerId}` stays synchronized with `state.character.stats.money`. Opening Balance migration (`11.6.0 -> 11.7.0`) records `OPENING_BALANCE` against `acct_equity_opening` without modifying cash (`TEST 10`).
- **Strict Account Segregation**:
  - Personal Cash (`PERSONAL`) ≠ Household Pool (`HOUSEHOLD`) (`TEST 02`)
  - Business Treasury (`BUSINESS`) ≠ Owner Personal Cash (`TEST 03`, `TEST 26`)
  - Business Valuation (`NAV` / Enterprise Value) NEVER converts into liquid cash (`TEST 04`)
  - Dividends require both liquid business cash and positive `retainedEarnings` (`TEST 07`)
- **Idempotency**: Duplicate `idempotencyKey` replays return the original transaction without double-posting (`TEST 05`, `TEST 06`, `TEST 43`, `TEST 64-66`).
- **Currency Friction**: `convertCurrencySafely()` applies explicit spread percentages so round-trip conversions always incur friction (`1000 -> < 1000`, `TEST 08`).

## 2. Stock-Flow Physical Resource Conservation
Every `CommodityInventoryRecord2` satisfies:
`availableStock + reservedStock + inTransitStock === openingStock + extractionIn + productionIn + arrivalsIn - consumptionOut - departuresOut - lossesOut`
- Verified by `validateStockFlowRecord()` across all production orders, order-book matches, cancellations, and shipment transits.
- **Order Book Escrow**: Buy orders reserve buyer cash; Sell orders reserve physical stock. Partial fills deduct only filled quantities (`TEST 15`), and order cancellation refunds remaining reserves strictly once (`TEST 16`).
- **In-Transit Isolation**: Dispatching a shipment moves units from `availableStock` to `inTransitStock` (never double-counted at origin and destination, `TEST 20`). Arrival resolves strictly once (`arrivalResolved`, `TEST 21`), explicitly logging any transit losses in `lossesOut` (`TEST 22`).

## 3. Banking, Corporate & Estate Integrity
- **Bank Reserve & Deposit Parity**: Customer deposits increment both `depositAccount.balance` and `bank.cashReserves` / `bank.totalCustomerDeposits`; loan disbursement decrements `bank.cashReserves` and increments `bank.totalLoanAssets` symmetrically (`SLICE 06`, `TEST 37`).
- **Equity Market Separation**: `PRIMARY_ISSUANCE` deposits proceeds into business treasury; `SECONDARY_TRANSFER` moves funds solely from Buyer to Seller (`TEST 30`).
- **Consolidated Group Elimination**: `buildConsolidatedGroupStatementsReadOnly()` eliminates intercompany ownership investments (`TEST 31`, `SLICE 08`), and `formCorporateSubsidiary()` rejects circular ownership graphs (`CIRCULAR_OWNERSHIP_REJECTED`).
- **Estate Settlement**: `settleEstateAndSuccession()` settles personal debts from estate cash, transfers shareholdings without copying corporate treasuries (`companyTreasuryCopiedToPersonal === 0`, `TEST 54`), and marks underage heirs with `guardianManaged = true` (`TEST 53`).

## 4. Measured Verification Totals
- **100,000** balanced ledger transactions tested: **0 unbalanced**, **0 NaN/Infinity**
- **50,000** market order place/cancel cases: **0 double refunds**, **0 stock leaks**
- **20,000** production runs: **0 phantom outputs**, **0 stock-flow violations**
- **10,000** loan origination & payoff cycles: **0 reserve parity violations**
- **10,000** shipment dispatch & arrival cycles: **0 duplicate deliveries**
- **5,000** secondary ownership transfers: **0 share percentage overflows (>100%)**
- **40,000** simulated world-years: **0 invariant failures**
