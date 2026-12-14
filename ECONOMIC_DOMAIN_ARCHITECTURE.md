# ECONOMIC DOMAIN ARCHITECTURE — PHASE 11.7
**Engine**: Living World Engine 2.0 (`ONE LIFE, TWO WORLDS`) | **Schema**: `11.7.0` | **Version**: `2.7.0`

## 1. Single-Kernel Integration
Phase 11.7 extends `SimulationKernel2` directly without adding any parallel scheduler, duplicate clock, or duplicate cash store:
- **Authoritative Clock**: `state.worldMonth` (`worldMonth ?? tick`), executing `processMonthlyGlobalEconomyTick()` once per month at Stage `11.98` inside `SimulationKernel2.advanceWorldMonth()`.
- **Command Boundary**: 22 typed `EngineCommandType` commands (`EconPlaceMarketOrder`, `EconCancelMarketOrder`, `EconExecuteProduction`, `EconDispatchShipment`, `EconFoundBusiness`, `EconUpdateBusinessStrategy`, `EconAssignDelegation`, `EconIssueOrTradeShares`, `EconDeclareDividend`, `EconFormCorporateSubsidiary`, `EconProposeMerger`, `EconRegisterIp`, `EconSignIpLicense`, `EconBankDepositOrWithdraw`, `EconApplyForLoan`, `EconRepayLoan`, `EconStockMarketAction`, `EconPurchaseInsurance`, `EconFileInsuranceClaim`, `EconEnactTaxOrPublicBudget`, `EconCreateFinancialGoal`, `EconSettleEstate`) routed exclusively through `SimulationKernel2.dispatchCommand()`.
- **Read-Only Presentation Boundary**: `buildGlobalEconomyDashboardReadModel()` and `GlobalEconomyDeveloperTools2` perform zero state mutation and zero RNG consumption on render, enforcing privacy isolation (player sees only personal accounts, owned businesses, and public market/macro data).

## 2. Module Topology
| Layer | Module | Responsibility |
|---|---|---|
| Schema | `src/engine2/types.ts` | Canonical Phase 11.7 runtime, ledger, market, production, corporate, banking, IP, insurance, fiscal, macro, and read-model types |
| Content Packs | `src/engine2/packs/EconomyCommoditiesAndIndustryPack.ts` | 240 commodities (80 Common / 80 Isekai / 80 Hunter), 60 industries, 120 production recipes, 80 business archetypes |
| Content Packs | `src/engine2/packs/EconomyFinanceAndTradePack.ts` | 60 trade/logistics patterns, 40 financial instruments, 60 economic projects, 40 IP patterns, `GlobalEconomyContentRegistry2`, `validateGlobalEconomyContent()` |
| Narrative Pack | `src/engine2/packs/EconomyNarrativePack.ts` | 36 7-state economic Story Arcs and 240 economic Storylet Archetypes registered with `NarrativeContentRegistry2` (0 compiler errors) |
| Core Engine | `src/engine2/economy/GlobalEconomyEngine2.ts` | Double-entry ledger, currency spread conversion, stock-flow inventory conservation, markets & order books, production, logistics, businesses & governance, IP royalties, banking & loans, simulated stocks, insurance, taxes & public budgets, macro & cycles, estate succession, monthly tick, invariant validator |
| Read Models & Tools | `src/engine2/economy/GlobalEconomyReadModelsAndTools.ts` | Balance sheets, income statements, cash flows, consolidated group elimination, business valuations, dashboard read model, developer diagnostics |
| UI Panel | `src/components/GlobalEconomyDashboardPanel.tsx` | Mobile Portrait (320–430px) Thai UI with 9 tabs wired via `onDispatchCommand` inside `SecondaryPanels.tsx` |

## 3. Cross-Domain Coupling
- **Phase 11.6 Civilization & Era Evolution**: Facility technology adoption checks `e2.civilization.techAdoptionsByKey[\`${regionId}::${techId}\`]` (`EARLY_ADOPTION` / `ESTABLISHED` + `operationalCapacity > 0`) or `facility.installedTechnologyIds`.
- **Phase 11.4 Careers & Households**: Employment contracts, personal salaries, and household accounts stay strictly isolated from corporate treasuries.
- **Hotfix 11.3.1 Blocking Milestones**: All economic ticks live strictly inside the monthly kernel pipeline gated by `TimeEngine.canAdvanceMonth()`, ensuring zero ticks or economic transactions during blocking milestone popups.
- **Hunter First Gate Canon**: All 80 Hunter commodities, 40 Hunter recipes, 25 Hunter business archetypes, and 80 Hunter storylets enforce `requiresPostFirstGate` / `eraScope = 'post_first_gate'`, remaining strictly locked prior to `First Gate`.
