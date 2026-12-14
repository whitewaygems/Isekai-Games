/**
 * PHASE 9.7C — AUTOMATED VERIFICATION SUITE
 * Inheritance, Wills, Debt Priority, Estate Tax, Disputes & Org Succession
 *
 * Run with: npx tsx src/tests/phase97CInheritanceTests.ts
 */

import { GameEngine } from '../engine/GameEngine';
import { Phase88SaveAndSettingsEngine } from '../engine/Phase88SaveAndSettingsEngine';
import { Phase97GenerationalEngine } from '../engine/Phase97GenerationalEngine';
import { Phase97CInheritanceEngine } from '../engine/Phase97CInheritanceEngine';
import { Phase6LifeEngine } from '../engine/Phase6LifeEngine';
import { Phase93OrganizationEngine } from '../engine/Phase93OrganizationEngine';
import { SKILLS_DATA } from '../data/skills';
import {
  BusinessEnterpriseRecord,
  DebtRecord,
  GameState,
  NPCEntity,
  PropertyAssetRecord,
} from '../types/game';

// ============================================================================
// IN-MEMORY STORAGE SHIM (Node / TSX Execution)
// ============================================================================
class MemoryStorage implements Storage {
  private store = new Map<string, string>();

  get length(): number {
    return this.store.size;
  }

  clear(): void {
    this.store.clear();
  }

  getItem(key: string): string | null {
    return this.store.has(key) ? this.store.get(key)! : null;
  }

  key(index: number): string | null {
    return Array.from(this.store.keys())[index] ?? null;
  }

  removeItem(key: string): void {
    this.store.delete(key);
  }

  setItem(key: string, value: string): void {
    this.store.set(key, String(value));
  }
}

const mockStorage = new MemoryStorage();
(globalThis as unknown as { localStorage: Storage }).localStorage = mockStorage;

const REAL_SKILL = SKILLS_DATA.find((s) => s.world === 'common') || SKILLS_DATA[0];

interface TestResult {
  id: string;
  name: string;
  passed: boolean;
  error?: string;
}

const results: TestResult[] = [];

function assert(condition: unknown, message: string): void {
  if (!condition) {
    throw new Error(`ASSERTION FAILED: ${message}`);
  }
}

function runTest(id: string, name: string, fn: () => void): void {
  mockStorage.clear();
  Phase88SaveAndSettingsEngine.resetAllGameData();
  try {
    fn();
    results.push({ id, name, passed: true });
    console.log(`✅ [${id}] ${name}`);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    results.push({ id, name, passed: false, error: msg });
    console.error(`❌ [${id}] ${name}\n   -> ${msg}`);
  }
}

function createAdultEngine(
  world: 'isekai' | 'hunter',
  seed: number,
  name: string,
  ageYears = 55
): GameEngine {
  const engine = new GameEngine();
  const state = engine.createNewLifeState(world, seed, name, 'male');
  engine.loadState(state);
  if (world === 'isekai' && engine.getState().isekaiPrologueActive) {
    engine.completeIsekaiPrologue();
  }
  const st = engine.getState();
  const months = ageYears * 12;
  st.tick = months;
  st.worldMonth = months;
  st.world.worldMonth = months;
  st.character.birthWorldMonth = 0;
  st.character.ageMonths = months;
  return engine;
}

function addFamilyNpc(
  state: GameState,
  overrides: Partial<NPCEntity> & {
    id: string;
    name: string;
    ageMonths: number;
    role: NPCEntity['role'];
  }
): NPCEntity {
  const npc: NPCEntity = {
    id: overrides.id,
    name: overrides.name,
    gender: overrides.gender ?? 'female',
    ageMonths: overrides.ageMonths,
    maxLifespanMonths: 960,
    birthWorldMonth: state.tick - overrides.ageMonths,
    role: overrides.role,
    affection: overrides.affection ?? 75,
    trust: overrides.trust ?? 75,
    respect: overrides.respect ?? 75,
    stats: {
      power: 32,
      int: 40,
      vit: 34,
      wealth: 35,
      fame: 20,
      health: 90,
      sense: 35,
    },
    traits: ['รอบคอบ'],
    careerId: 'isekai_merchant',
    careerName: 'นักธุรกิจการค้า',
    rank: 'C',
    factionId: 'faction_neutral',
    factionName: state.world.kingdomOrNationName,
    goals: 'สร้างความมั่นคง',
    memory: [],
    alive: overrides.alive ?? true,
    location: state.world.primaryCityName,
    inParty: false,
    awakened: false,
    parentIds: overrides.parentIds ?? [],
    spouseId: overrides.spouseId,
    childrenIds: overrides.childrenIds ?? [],
    monthlyIncome: 1500,
    learnedSkillIds: [REAL_SKILL.id],
    skillMasteryMap: { [REAL_SKILL.id]: 40 },
    skills: [{ id: REAL_SKILL.id, name: REAL_SKILL.name, level: 2 }],
    hiddenPotential: 65,
    mana: 20,
  };
  state.npcs.push(npc);
  return npc;
}

function setPlayerLiquidCash(state: GameState, cash: number, savings = 0): void {
  state.character.stats.money = cash;
  Phase6LifeEngine.ensurePhase6State(state);
  state.personalFinances!.cash = cash;
  state.personalFinances!.savings = savings;
  Phase6LifeEngine.recalculateNetWorth(state);
}

function addAsset(state: GameState, overrides: Partial<PropertyAssetRecord> & { id: string; name: string; currentValue: number }): PropertyAssetRecord {
  Phase6LifeEngine.ensurePhase6State(state);
  const asset: PropertyAssetRecord = {
    id: overrides.id,
    templateId: 'prop_estate',
    name: overrides.name,
    category: overrides.category ?? 'Land',
    purchasePrice: overrides.currentValue,
    currentValue: overrides.currentValue,
    ownershipShare: overrides.ownershipShare ?? 100,
    monthlyIncome: overrides.monthlyIncome ?? 250,
    monthlyMaintenance: overrides.monthlyMaintenance ?? 120,
    liquidity: overrides.liquidity ?? 'HIGH',
    acquiredTick: state.tick,
  };
  state.assets!.push(asset);
  state.ownershipRecords!.push({
    entityId: asset.id,
    entityType: 'asset',
    entityName: asset.name,
    owners: [{ ownerId: 'player', ownerName: state.character.name, sharePct: asset.ownershipShare }],
  });
  Phase6LifeEngine.recalculateNetWorth(state);
  return asset;
}

function addBusiness(state: GameState, overrides: Partial<BusinessEnterpriseRecord> & { id: string; name: string; capital: number }): BusinessEnterpriseRecord {
  Phase6LifeEngine.ensurePhase6State(state);
  const biz: BusinessEnterpriseRecord = {
    id: overrides.id,
    templateId: 'biz_trading',
    name: overrides.name,
    ownerIds: ['player'],
    playerOwnershipPct: overrides.playerOwnershipPct ?? 100,
    world: state.character.world,
    industry: 'การค้า',
    location: state.world.primaryCityName,
    capital: overrides.capital,
    cash: overrides.cash ?? 2000,
    assets: overrides.assets ?? 4000,
    monthlyRevenue: 3000,
    monthlyOperatingCosts: 1800,
    lastOperatingProfit: 1200,
    lastOwnerDistribution: 600,
    employees: 8,
    businessLevel: 2,
    reputation: 60,
    marketShare: 15,
    risks: [],
    status: 'ACTIVE',
    foundedTick: state.tick,
    lastProcessedTick: state.tick,
  };
  state.businessRegistry!.push(biz);
  state.ownershipRecords!.push({
    entityId: biz.id,
    entityType: 'business',
    entityName: biz.name,
    owners: [{ ownerId: 'player', ownerName: state.character.name, sharePct: biz.playerOwnershipPct }],
  });
  Phase6LifeEngine.recalculateNetWorth(state);
  return biz;
}

function addDebt(state: GameState, id: string, name: string, balance: number): DebtRecord {
  Phase6LifeEngine.ensurePhase6State(state);
  const debt: DebtRecord = {
    id,
    name,
    category: 'business',
    principal: balance,
    interestRateMonthly: 0.01,
    remainingBalance: balance,
    monthlyPayment: Math.round(balance * 0.04),
    creditorId: 'cred_bank',
    creditorName: 'ธนาคารกลาง',
    status: 'ACTIVE',
    createdTick: state.tick,
    lastInterestTick: state.tick,
    missedMonths: 0,
  };
  state.debts!.push(debt);
  Phase6LifeEngine.recalculateNetWorth(state);
  return debt;
}

// ============================================================================
// C01: Will Editor Validation, Custom Shares & Revoke
// ============================================================================
runTest('C01', 'Will Editor validates age/shares, persists valid will & revokes cleanly to INTESTATE', () => {
  // Age < 15 must be rejected
  const youngEngine = createAdultEngine('isekai', 3001, 'เด็กชายทิม', 10);
  const youngRes = youngEngine.updateWill({ willMode: 'EQUAL_CHILDREN' });
  assert(!youngRes.success, 'Characters under age 15 must not be allowed to draft a legal will');

  // Adult with 2 children
  const engine = createAdultEngine('isekai', 3002, 'ลอร์ดอัลดริก', 52);
  const st = engine.getState();
  const c1 = addFamilyNpc(st, {
    id: 'npc_c1',
    name: 'เอเลน่า อัลดริก',
    ageMonths: 288,
    role: 'child',
    parentIds: [st.character.characterId!],
  });
  const c2 = addFamilyNpc(st, {
    id: 'npc_c2',
    name: 'มาร์คัส อัลดริก',
    ageMonths: 240,
    role: 'child',
    gender: 'male',
    parentIds: [st.character.characterId!],
  });
  st.childrenIds = [c1.id, c2.id];

  // Exceeding 100% must fail
  const overRes = engine.updateWill({
    willMode: 'CUSTOM_SHARES',
    customHeirShares: [
      { heirNpcId: c1.id, sharePct: 70 },
      { heirNpcId: c2.id, sharePct: 50 },
    ],
  });
  assert(!overRes.success, 'Custom shares summing above 100% must be rejected');

  // Valid custom will (60% / 30% + 10% charity)
  const validRes = engine.updateWill({
    willMode: 'CUSTOM_SHARES',
    customHeirShares: [
      { heirNpcId: c1.id, sharePct: 60 },
      { heirNpcId: c2.id, sharePct: 30 },
    ],
    charitySharePct: 10,
    personalMessageThai: 'ขอให้รักษาความสามัคคีในตระกูล',
  });
  assert(validRes.success, `Valid custom will failed: ${validRes.message}`);
  assert(st.inheritancePlan?.willStatus === 'VALID_WILL', 'Will status must be VALID_WILL');

  const preview = engine.getEstatePreview();
  assert(preview.willStatus === 'VALID_WILL', 'Estate preview must reflect VALID_WILL');
  assert(preview.heirs.length === 2, 'Preview must list 2 living heirs');

  // Revoke returns cleanly to INTESTATE
  const revRes = engine.revokeWill();
  assert(revRes.success, 'Revoking will must succeed');
  assert(st.inheritancePlan?.willStatus === 'INTESTATE', 'Will status must revert to INTESTATE');
  assert(st.inheritancePlan?.willMode === 'INTESTATE_DEFAULT', 'Will mode must revert to INTESTATE_DEFAULT');
});

// ============================================================================
// C02: Intestate Succession & Representation Right (รับมรดกแทนที่)
// ============================================================================
runTest('C02', 'Intestate succession honors living child + grandchild representing deceased child', () => {
  const engine = createAdultEngine('isekai', 3003, 'วิกเตอร์ ฟอนเทน', 72);
  const st = engine.getState();
  const founderId = st.character.characterId!;
  setPlayerLiquidCash(st, 12000); // Under 25k exemption -> 0 tax

  const livingDaughter = addFamilyNpc(st, {
    id: 'npc_live_daughter',
    name: 'โซเฟีย ฟอนเทน',
    ageMonths: 420,
    role: 'child',
    parentIds: [founderId],
  });
  const deceasedSon = addFamilyNpc(st, {
    id: 'npc_dead_son',
    name: 'โรแลนด์ ฟอนเทน',
    ageMonths: 456,
    role: 'child',
    gender: 'male',
    alive: false,
    parentIds: [founderId],
    childrenIds: ['npc_rep_grandson'],
  });
  const repGrandson = addFamilyNpc(st, {
    id: 'npc_rep_grandson',
    name: 'ลูคัส ฟอนเทน',
    ageMonths: 192,
    role: 'child',
    gender: 'male',
    parentIds: [deceasedSon.id],
  });
  st.childrenIds = [livingDaughter.id, deceasedSon.id];

  // Ensure INTESTATE
  engine.revokeWill();
  st.character.alive = false;
  st.character.deathTick = st.tick;
  Phase97GenerationalEngine.resolveDeathOnce(st);

  const audit = st.inheritancePlan?.lastEstateAudit;
  assert(audit !== undefined, 'Estate settlement audit must be created on death');
  assert(!audit!.usedValidWill, 'Intestate settlement must record usedValidWill = false');
  assert(audit!.conservationVerified, 'Financial conservation invariant must pass');
  assert(audit!.distributions.length === 2, `Expected 2 heirs (living daughter + rep grandson), got ${audit!.distributions.length}`);

  const d1 = audit!.distributions.find((d) => d.heirNpcId === livingDaughter.id);
  const d2 = audit!.distributions.find((d) => d.heirNpcId === repGrandson.id);
  assert(d1 && d1.cashReceived === 6000, `Living daughter must receive 6,000, got ${d1?.cashReceived}`);
  assert(d2 && d2.cashReceived === 6000, `Representing grandson must receive 6,000, got ${d2?.cashReceived}`);
});

// ============================================================================
// C03: Creditor Priority Debt Settlement & Forced Asset Liquidation
// ============================================================================
runTest('C03', 'Creditor-first debt priority liquidates assets before heirs & never lets successor inherit sold asset', () => {
  const engine = createAdultEngine('hunter', 3004, 'ปกรณ์ ศิริวัฒน์', 58);
  const st = engine.getState();
  const founderId = st.character.characterId!;
  setPlayerLiquidCash(st, 4000);
  const land = addAsset(st, {
    id: 'asset_debt_land',
    name: 'ที่ดินย่านชานเมือง',
    currentValue: 15000, // 80% forced liquidation = 12,000
    liquidity: 'HIGH',
  });
  addDebt(st, 'debt_big_loan', 'สินเชื่อขยายกิจการ', 15000);

  const child = addFamilyNpc(st, {
    id: 'npc_debt_heir',
    name: 'พิมพ์ชนก ศิริวัฒน์',
    ageMonths: 288,
    role: 'child',
    parentIds: [founderId],
  });
  st.childrenIds = [child.id];

  st.character.alive = false;
  st.character.deathTick = st.tick;
  Phase97GenerationalEngine.resolveDeathOnce(st);

  const audit = st.inheritancePlan!.lastEstateAudit!;
  assert(audit.conservationVerified, 'Financial conservation must hold during forced liquidation');
  assert(audit.debtsSettledFromCash === 4000, `Expected 4,000 paid from cash, got ${audit.debtsSettledFromCash}`);
  assert(audit.debtsSettledFromLiquidation === 11000, `Expected 11,000 paid from liquidation, got ${audit.debtsSettledFromLiquidation}`);
  assert(audit.liquidationProceeds === 12000, `Expected 12,000 liquidation proceeds, got ${audit.liquidationProceeds}`);
  assert(audit.liquidatedAssetNames.length === 1, 'Land must be recorded as liquidated');
  assert(audit.unpaidDebtWrittenOff === 0, 'Full 15,000 debt must be covered');

  // Surplus cash = 4,000 + 12,000 - 15,000 = 1,000 (below tax threshold -> 1,000 to child)
  const heirDist = audit.distributions.find((d) => d.heirNpcId === child.id)!;
  assert(heirDist.cashReceived === 1000, `Expected 1,000 surplus cash to heir, got ${heirDist.cashReceived}`);
  assert(!heirDist.assetIdsReceived.includes(land.id), 'Liquidated asset MUST NOT be distributed to heir');

  // Transfer to child -> successor must NOT own the liquidated land and must have 0 debt
  const tr = engine.transferToSuccessor(child.id);
  assert(tr.success, `Transfer failed: ${tr.error}`);
  assert((engine.getState().assets || []).length === 0, 'Successor must not hold already-liquidated asset');
  assert((engine.getState().debts || []).length === 0, 'Successor must not inherit settled estate debt');
});

// ============================================================================
// C04: Estate Insolvency (Debt > Total Estate) — Zero Negative Cash to Heirs
// ============================================================================
runTest('C04', 'Insolvent estate pays creditors up to available value, writes off remainder, and leaves 0 debt/negative cash to heirs', () => {
  const engine = createAdultEngine('isekai', 3005, 'บารอนผู้ล้มละลาย', 60);
  const st = engine.getState();
  setPlayerLiquidCash(st, 3000);
  addDebt(st, 'debt_insolvent', 'หนี้พันธบัตรราชสำนัก', 50000);

  const son = addFamilyNpc(st, {
    id: 'npc_insolvent_son',
    name: 'เอ็ดมันด์',
    gender: 'male',
    ageMonths: 264,
    role: 'child',
    parentIds: [st.character.characterId!],
  });
  st.childrenIds = [son.id];

  st.character.alive = false;
  st.character.deathTick = st.tick;
  Phase97GenerationalEngine.resolveDeathOnce(st);

  const audit = st.inheritancePlan!.lastEstateAudit!;
  assert(audit.conservationVerified, 'Conservation must hold for insolvent estate');
  assert(audit.debtsSettledFromCash === 3000, 'All 3,000 cash must go to creditor');
  assert(audit.unpaidDebtWrittenOff === 47000, `Expected 47,000 written off, got ${audit.unpaidDebtWrittenOff}`);
  assert(audit.totalCashDistributedToHeirs === 0, 'Heirs must receive 0 cash when insolvent');
  assert(audit.estateTax.taxAmount === 0, 'Insolvent estate must pay 0 estate tax');

  const tr = engine.transferToSuccessor(son.id);
  assert(tr.success, `Transfer failed: ${tr.error}`);
  assert(engine.getState().character.stats.money >= 0, 'Successor cash must NEVER be negative');
});

// ============================================================================
// C05: Progressive World Estate Tax (Isekai vs Hunter)
// ============================================================================
runTest('C05', 'Progressive World Estate Tax respects exemption brackets & deducts accurately with conservation', () => {
  const isekaiLow = Phase97CInheritanceEngine.calculateEstateTax(20000, 'isekai');
  assert(isekaiLow.taxAmount === 0, 'Isekai estate <= 25,000 must be tax-exempt');

  const hunterLow = Phase97CInheritanceEngine.calculateEstateTax(28000, 'hunter');
  assert(hunterLow.taxAmount === 0, 'Hunter estate <= 30,000 must be tax-exempt');

  // Isekai 200,000: (100k - 25k)*5% + (200k - 100k)*10% = 3,750 + 10,000 = 13,750
  const isekaiHigh = Phase97CInheritanceEngine.calculateEstateTax(200000, 'isekai');
  assert(isekaiHigh.taxAmount === 13750, `Expected Isekai tax 13,750 on 200k, got ${isekaiHigh.taxAmount}`);

  // Hunter 200,000: (120k - 30k)*6% + (200k - 120k)*12% = 5,400 + 9,600 = 15,000
  const hunterHigh = Phase97CInheritanceEngine.calculateEstateTax(200000, 'hunter');
  assert(hunterHigh.taxAmount === 15000, `Expected Hunter tax 15,000 on 200k, got ${hunterHigh.taxAmount}`);

  // Live death settlement on 200,000 cash Isekai estate
  const engine = createAdultEngine('isekai', 3006, 'ดยุคเฮนรี่', 70);
  const st = engine.getState();
  setPlayerLiquidCash(st, 200000);
  const daughter = addFamilyNpc(st, {
    id: 'npc_tax_heir',
    name: 'อิซาเบลล่า',
    ageMonths: 360,
    role: 'child',
    parentIds: [st.character.characterId!],
  });
  st.childrenIds = [daughter.id];

  st.character.alive = false;
  st.character.deathTick = st.tick;
  Phase97GenerationalEngine.resolveDeathOnce(st);

  const audit = st.inheritancePlan!.lastEstateAudit!;
  assert(audit.conservationVerified, 'Conservation must hold after estate tax');
  assert(audit.estateTax.taxAmount === 13750, `Expected 13,750 tax deducted, got ${audit.estateTax.taxAmount}`);
  assert(
    audit.totalCashDistributedToHeirs === 200000 - 13750,
    `Heir must receive exact after-tax cash 186,250, got ${audit.totalCashDistributedToHeirs}`
  );
});

// ============================================================================
// C06: Legal Heir Dispute Triggered by Unequal Will on Substantial Estate
// ============================================================================
runTest('C06', 'Disinheriting close living heirs on a large estate triggers Legal Heir Dispute & probate fees', () => {
  const engine = createAdultEngine('hunter', 3007, 'เจ้าสัวสมชาย', 68);
  const st = engine.getState();
  const founderId = st.character.characterId!;
  setPlayerLiquidCash(st, 120000);

  const favoredSon = addFamilyNpc(st, {
    id: 'npc_favored_son',
    name: 'ธนินท์ สมชาย',
    gender: 'male',
    ageMonths: 360,
    role: 'child',
    parentIds: [founderId],
  });
  const excludedDaughter = addFamilyNpc(st, {
    id: 'npc_excluded_daughter',
    name: 'ปวีณา สมชาย',
    gender: 'female',
    ageMonths: 312,
    role: 'child',
    trust: 80,
    affection: 80,
    parentIds: [founderId],
  });
  st.childrenIds = [favoredSon.id, excludedDaughter.id];

  // Designate 100% to favoredSon (excluding daughter completely)
  const willRes = engine.updateWill({
    willMode: 'DESIGNATED_HEIR',
    primaryHeirNpcId: favoredSon.id,
  });
  assert(willRes.success, `Will update failed: ${willRes.message}`);

  const preview = engine.getEstatePreview();
  assert(preview.disputeRisk.severity === 'HIGH', `Expected HIGH dispute risk, got ${preview.disputeRisk.severity}`);

  const trustBefore = excludedDaughter.trust;
  st.character.alive = false;
  st.character.deathTick = st.tick;
  Phase97GenerationalEngine.resolveDeathOnce(st);

  const audit = st.inheritancePlan!.lastEstateAudit!;
  assert(audit.conservationVerified, 'Conservation must hold after dispute fees');
  assert(audit.dispute.occurred === true, 'Legal dispute must trigger on death');
  assert(audit.dispute.severity === 'HIGH', 'Dispute severity must be HIGH');
  assert(audit.dispute.legalFeeDeducted > 0, 'Probate legal fees must be deducted');
  assert(
    audit.dispute.challengerIds.includes(excludedDaughter.id),
    'Excluded daughter must be recorded as challenger'
  );
  assert(excludedDaughter.trust < trustBefore, 'Excluded heir trust must drop after dispute');
});

// ============================================================================
// C07: Specific Asset & Business Bequests Transfer Exclusively to Named Heirs
// ============================================================================
runTest('C07', 'Specific asset & business bequests transfer exclusively to named recipients with zero duplication', () => {
  const engine = createAdultEngine('isekai', 3008, 'พ่อค้าใหญ่ลอเรนซ์', 62);
  const st = engine.getState();
  const founderId = st.character.characterId!;
  setPlayerLiquidCash(st, 10000);

  const manor = addAsset(st, { id: 'asset_manor', name: 'คฤหาสน์ตะวันตก', currentValue: 8000 });
  const guildShop = addBusiness(st, { id: 'biz_shop', name: 'ห้างสรรพสินค้าลอเรนซ์', capital: 6000 });

  const childA = addFamilyNpc(st, {
    id: 'npc_bequest_a',
    name: 'อเล็กซ์ ลอเรนซ์',
    gender: 'male',
    ageMonths: 324,
    role: 'child',
    parentIds: [founderId],
  });
  const childB = addFamilyNpc(st, {
    id: 'npc_bequest_b',
    name: 'เบลล่า ลอเรนซ์',
    gender: 'female',
    ageMonths: 288,
    role: 'child',
    parentIds: [founderId],
  });
  st.childrenIds = [childA.id, childB.id];

  const willRes = engine.updateWill({
    willMode: 'EQUAL_CHILDREN',
    specificAssetBequests: { [manor.id]: childA.id },
    specificBusinessBequests: { [guildShop.id]: childB.id },
  });
  assert(willRes.success, `Will update failed: ${willRes.message}`);

  st.character.alive = false;
  st.character.deathTick = st.tick;
  Phase97GenerationalEngine.resolveDeathOnce(st);

  const audit = st.inheritancePlan!.lastEstateAudit!;
  const distA = audit.distributions.find((d) => d.heirNpcId === childA.id)!;
  const distB = audit.distributions.find((d) => d.heirNpcId === childB.id)!;
  assert(distA.assetIdsReceived.includes(manor.id), 'Child A must receive bequeathed manor');
  assert(!distA.businessIdsReceived.includes(guildShop.id), 'Child A must NOT receive Child B business');
  assert(distB.businessIdsReceived.includes(guildShop.id), 'Child B must receive bequeathed business');
  assert(!distB.assetIdsReceived.includes(manor.id), 'Child B must NOT receive Child A manor');

  // Transfer to Child A -> owns manor ONLY, NOT guildShop, and starts with fresh INTESTATE will
  const tr = engine.transferToSuccessor(childA.id);
  assert(tr.success, `Transfer failed: ${tr.error}`);
  const st2 = engine.getState();
  assert((st2.assets || []).some((a) => a.id === manor.id), 'Child A must retain inherited manor');
  const bizAfter = (st2.businessRegistry || []).find((b) => b.id === guildShop.id)!;
  assert(bizAfter.playerOwnershipPct === 0, 'Business bequeathed to Child B must have 0% ownership for Child A');
  assert(st2.inheritancePlan?.willStatus === 'INTESTATE', 'Successor must start with fresh INTESTATE plan');
});

// ============================================================================
// C08: Organization Governance Succession (HEREDITARY vs ELECTED_LEADERSHIP)
// ============================================================================
runTest('C08', 'Organization succession honors HEREDITARY nomination while strictly blocking auto-inheritance on ELECTED orgs', () => {
  const engine = createAdultEngine('isekai', 3009, 'จอมทัพเรกูลัส', 64);
  const st = engine.getState();
  const founderId = st.character.characterId!;
  Phase93OrganizationEngine.ensurePhase93State(st);

  const adultDaughter = addFamilyNpc(st, {
    id: 'npc_org_heir',
    name: 'เซเลสต์ เรกูลัส',
    gender: 'female',
    ageMonths: 312, // 26 years old
    role: 'child',
    parentIds: [founderId],
  });
  st.childrenIds = [adultDaughter.id];

  // Pick two existing organizations (or create test org instances) with different governance models
  const allOrgs = Object.values(st.organizations || {});
  assert(allOrgs.length >= 2, 'World must have at least 2 organizations');
  const heredOrg = allOrgs[0];
  const electedOrg = allOrgs[1];

  heredOrg.governanceModel = 'HEREDITARY';
  electedOrg.governanceModel = 'ELECTED_LEADERSHIP';

  // Make player leader of both orgs and ensure electedOrg has another senior member
  const makePlayerLeader = (org: typeof heredOrg) => {
    const leaderPos = org.positions.find((p) => p.isLeader) || org.positions[org.positions.length - 1];
    org.leaderActorId = 'player';
    org.leaderName = st.character.name;
    st.organizationMemberships = (st.organizationMemberships || []).filter(
      (m) => !(m.organizationId === org.organizationId && m.isPlayer)
    );
    st.organizationMemberships.push({
      membershipId: `mem_player_${org.organizationId}`,
      organizationId: org.organizationId,
      actorId: 'player',
      actorName: st.character.name,
      isPlayer: true,
      positionId: leaderPos.positionId,
      positionTitleThai: leaderPos.titleThai,
      tierLevel: leaderPos.tierLevel,
      isExecutive: true,
      isLeader: true,
      permissions: [...leaderPos.permissions],
      joinedAtTick: 0,
      lastPromotedTick: 0,
      lastSalaryPaidTick: Math.max(0, st.tick - 1),
      performanceScore: 90,
      missionsCompleted: 10,
      monthlySalary: leaderPos.baseSalary,
      ownershipSharePct: 50,
      status: 'ACTIVE',
      attitude: {
        personalRelationship: 100,
        trustInLeader: 95,
        organizationLoyalty: 95,
        jobSatisfaction: 90,
        workloadPct: 80,
        lastReviewTick: st.tick,
        grievances: [],
      },
    });
  };
  makePlayerLeader(heredOrg);
  makePlayerLeader(electedOrg);

  // Add a qualified internal veteran to electedOrg so council/election chooses them
  const veteranNpc = addFamilyNpc(st, {
    id: 'npc_org_veteran',
    name: 'รองหัวหน้าอาวุโส คาร์ล',
    gender: 'male',
    ageMonths: 480,
    role: 'friend',
  });
  const seniorPos = electedOrg.positions.find((p) => !p.isLeader) || electedOrg.positions[0];
  Phase93OrganizationEngine.createMembershipRecord(st, electedOrg, veteranNpc, seniorPos, 0);

  // Nominate adultDaughter for BOTH organizations in Will
  const willRes = engine.updateWill({
    willMode: 'DESIGNATED_HEIR',
    primaryHeirNpcId: adultDaughter.id,
    orgSuccessionNominations: {
      [heredOrg.organizationId]: adultDaughter.id,
      [electedOrg.organizationId]: adultDaughter.id,
    },
  });
  assert(willRes.success, `Will nomination failed: ${willRes.message}`);

  // Resolve death -> check governance outcomes!
  st.character.alive = false;
  st.character.deathTick = st.tick;
  Phase97GenerationalEngine.resolveDeathOnce(st);

  const audit = st.inheritancePlan!.lastEstateAudit!;
  const heredOutcome = audit.orgSuccessionOutcomes.find(
    (o) => o.organizationId === heredOrg.organizationId
  );
  const electedOutcome = audit.orgSuccessionOutcomes.find(
    (o) => o.organizationId === electedOrg.organizationId
  );

  assert(heredOutcome !== undefined, 'Hereditary org outcome must be recorded');
  assert(
    heredOutcome!.honoredHereditaryNomination === true &&
      heredOrg.leaderActorId === adultDaughter.id,
    `HEREDITARY org must install nominated adult heir (${adultDaughter.id}), got ${heredOrg.leaderActorId}`
  );

  assert(electedOutcome !== undefined, 'Elected org outcome must be recorded');
  assert(
    electedOutcome!.honoredHereditaryNomination === false &&
      electedOrg.leaderActorId !== adultDaughter.id &&
      electedOrg.leaderActorId !== 'player',
    `ELECTED org MUST reject hereditary auto-inheritance; got leader=${electedOrg.leaderActorId}`
  );
});

// ============================================================================
// C09: Strict Idempotency & Multi-Generation Dynasty Estate Ledger Persistence
// ============================================================================
runTest('C09', 'Estate settlement is strictly idempotent & Dynasty Estate Ledger persists across save/reload', () => {
  const created = Phase88SaveAndSettingsEngine.createNewLifeInSlot(
    1,
    'hunter',
    3010,
    'สุรศักดิ์ ภักดี',
    'male'
  );
  assert(created.success && created.record?.gameState && created.commitToken, 'Slot 1 init failed');
  const engine = new GameEngine(created.record!.gameState!);
  const st = engine.getState();
  st.tick = 600;
  st.worldMonth = 600;
  st.world.worldMonth = 600;
  st.character.ageMonths = 600;
  setPlayerLiquidCash(st, 60000);

  const daughter = addFamilyNpc(st, {
    id: 'npc_ledger_daughter',
    name: 'ณัฐชา ภักดี',
    ageMonths: 300,
    role: 'child',
    parentIds: [st.character.characterId!],
  });
  st.childrenIds = [daughter.id];

  assert(
    engine.updateWill({
      willMode: 'DESIGNATED_HEIR',
      primaryHeirNpcId: daughter.id,
      charitySharePct: 10,
    }).success,
    'Will update failed'
  );

  st.character.alive = false;
  st.character.deathTick = st.tick;

  // Call resolveDeathOnce & executeEstateSettlementOnce TWICE -> must produce identical single record!
  Phase97GenerationalEngine.resolveDeathOnce(st);
  const firstAudit = structuredClone(st.inheritancePlan!.lastEstateAudit!);
  Phase97GenerationalEngine.resolveDeathOnce(st);
  Phase97CInheritanceEngine.executeEstateSettlementOnce(st);

  const ledger = st.dynastyOverview?.dynastyEstateLedger || [];
  assert(ledger.length === 1, `Idempotency violation: expected 1 ledger entry, got ${ledger.length}`);
  assert(
    st.inheritancePlan!.lastEstateAudit!.totalCashDistributedToHeirs ===
      firstAudit.totalCashDistributedToHeirs,
    'Repeated death/estate calls must never alter or duplicate heir payout'
  );

  // Transfer to Gen 2, commit atomically to Slot 1, and reload
  const preSnap = structuredClone(st);
  const tr = engine.transferToSuccessor(daughter.id);
  assert(tr.success, `Transfer failed: ${tr.error}`);

  const commit = Phase88SaveAndSettingsEngine.commitSuccessorTransferToSlot(
    1,
    engine.getState(),
    created.commitToken!,
    preSnap
  );
  assert(commit.success, `Commit failed: ${commit.error}`);

  const reloaded = Phase88SaveAndSettingsEngine.loadSlot(1);
  assert(reloaded.success && reloaded.record?.gameState, 'Reload failed');
  const reloadedState = reloaded.record!.gameState!;
  assert(
    (reloadedState.dynastyOverview?.dynastyEstateLedger || []).length === 1,
    'Dynasty Estate Ledger must persist across atomic transfer & save/reload'
  );
  assert(
    reloadedState.dynastyOverview!.dynastyEstateLedger![0].deceasedName === 'สุรศักดิ์ ภักดี',
    'Persisted estate audit must retain predecessor details'
  );
});

// ============================================================================
// SUMMARY
// ============================================================================
const passedCount = results.filter((r) => r.passed).length;
const failedCount = results.filter((r) => !r.passed).length;
console.log('\n======================================================');
console.log(`PHASE 9.7C INHERITANCE TESTS SUMMARY: ${passedCount}/${results.length} PASSED, ${failedCount} FAILED`);
console.log('======================================================');

if (failedCount > 0) {
  process.exit(1);
}
