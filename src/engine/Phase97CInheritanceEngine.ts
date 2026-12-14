import {
  BusinessEnterpriseRecord,
  EstateDebtSettlementLine,
  EstateDisputeReport,
  EstateDisputeSeverity,
  EstateHeirCandidateInfo,
  EstatePreviewSummary,
  EstateSettlementReport,
  EstateTaxCalculation,
  GameState,
  InheritancePlanState,
  NPCEntity,
  OrganizationGovernanceModel,
  OrganizationSuccessionOutcome,
  PropertyAssetRecord,
  WillDistributionMode,
  WillHeirAllocation,
  WorldType,
} from '../types/game';
import { TimeEngine } from './TimeEngine';
import { Phase93OrganizationEngine } from './Phase93OrganizationEngine';

export const WILL_MODE_LABELS_THAI: Record<WillDistributionMode, string> = {
  INTESTATE_DEFAULT: 'แบ่งตามกฎหมายมรดก (ไม่มีพินัยกรรม)',
  EQUAL_CHILDREN: 'แบ่งเท่ากันในหมู่บุตรหลานสายตรง',
  PRIMOGENITURE: 'ทายาทหัวปีสืบทอดหลัก (70/30)',
  SPOUSE_THEN_CHILDREN: 'คู่สมรส 50% และบุตรหลาน 50%',
  DESIGNATED_HEIR: 'มอบให้ทายาทหลักที่ระบุในพินัยกรรม',
  CUSTOM_SHARES: 'กำหนดสัดส่วนพินัยกรรมรายบุคคล',
  CHARITY_AND_GUILD: 'บริจาคสาธารณกุศล/สมาคม และแบ่งส่วนที่เหลือ',
};

const GOVERNANCE_SUCCESSION_LABELS_THAI: Record<OrganizationGovernanceModel, string> = {
  HEREDITARY: 'สืบทอดทางสายเลือด (อนุญาตให้ระบุทายาทรับตำแหน่งผู้นำได้)',
  SHAREHOLDER_LED: 'ระบบผู้ถือหุ้น (ผู้ถือหุ้นและผู้บริหารสูงสุดได้รับเลือก)',
  FOUNDER_LED: 'ระบบผู้ก่อตั้ง (เมื่อผู้ก่อตั้งล่วงลับ ผู้อาวุโสในองค์กรสืบทอดตามกฎ)',
  COUNCIL_LED: 'ระบบสภาบริหาร (สภาคัดเลือกผู้นำจากสมาชิก ไม่โอนเป็นมรดก)',
  ELECTED_LEADERSHIP: 'ระบบเลือกตั้ง (สมาชิกเลือกตั้งผู้นำใหม่ ไม่โอนเป็นมรดก)',
  APPOINTED_LEADERSHIP: 'ระบบแต่งตั้งโดยส่วนกลาง (ไม่โอนเป็นมรดก)',
};

interface ResolvedHeirEntry {
  npc: NPCEntity;
  priorityGroup: 'SPOUSE' | 'CHILD' | 'GRANDCHILD_REP' | 'SIBLING';
  relationLabelThai: string;
}

/**
 * PHASE 9.7C — INHERITANCE, WILLS, DEBT PRIORITY, ESTATE TAX, DISPUTES & ORG SUCCESSION ENGINE
 *
 * Guarantees:
 * 1. Strict idempotency per characterId (never double-distributes cash, assets, or org leadership).
 * 2. Strict financial conservation (outflows <= grossLiquidCash + liquidationProceeds; zero phantom money).
 * 3. Creditor-first debt priority (cash -> forced asset/business liquidation -> legal write-off; never negative cash to heirs).
 * 4. World-authentic progressive Estate Tax brackets (Isekai Crown Tax vs Hunter Metro/Association Levy).
 * 5. Deterministic Legal Heir Dispute modeling when Wills exclude close living heirs on significant estates.
 * 6. Governance-authentic Organization Succession (HEREDITARY vs SHAREHOLDER_LED vs COUNCIL/ELECTED/APPOINTED).
 * 7. Zero fabricated heirs (uses only REAL living family NPCs from Family Registry).
 */
export class Phase97CInheritanceEngine {
  private static clamp(val: number, min: number, max: number): number {
    return Math.max(min, Math.min(max, val));
  }

  private static estimateBusinessEquityValue(biz: BusinessEnterpriseRecord): number {
    const share = Math.max(0, Math.min(100, biz.playerOwnershipPct || 0)) / 100;
    const baseVal = Math.max(0, (biz.cash || 0) + (biz.assets || 0) + (biz.capital || 0) * 0.5);
    return Math.round(baseVal * share);
  }

  private static estimateAssetOwnedValue(asset: PropertyAssetRecord): number {
    const share = Math.max(0, Math.min(100, asset.ownershipShare || 100)) / 100;
    return Math.round(Math.max(0, asset.currentValue || 0) * share);
  }

  private static mapLegacyRuleToWillMode(
    plan: InheritancePlanState
  ): WillDistributionMode {
    if (plan.willMode) return plan.willMode;
    if (plan.distributionRule === 'PRIMARY_HEIR') return 'DESIGNATED_HEIR';
    if (plan.distributionRule === 'SPOUSE_FIRST') return 'SPOUSE_THEN_CHILDREN';
    if (plan.distributionRule === 'CHARITY_AND_GUILD') return 'CHARITY_AND_GUILD';
    return 'INTESTATE_DEFAULT';
  }

  private static mapWillModeToLegacyRule(
    mode: WillDistributionMode
  ): InheritancePlanState['distributionRule'] {
    if (mode === 'DESIGNATED_HEIR' || mode === 'PRIMOGENITURE') return 'PRIMARY_HEIR';
    if (mode === 'SPOUSE_THEN_CHILDREN') return 'SPOUSE_FIRST';
    if (mode === 'CHARITY_AND_GUILD') return 'CHARITY_AND_GUILD';
    return 'EQUAL_FAMILY';
  }

  /**
   * Backward-compatible, idempotent state initializer for Phase 9.7C fields on InheritancePlanState.
   */
  public static ensureInheritancePlanState(state: GameState): InheritancePlanState {
    if (!state.inheritancePlan) {
      const livingDirectChild = this.findDirectChildren(state).find((c) => c.alive);
      state.inheritancePlan = {
        primaryHeirNpcId: livingDirectChild?.id || null,
        primaryHeirName: livingDirectChild?.name || 'ทายาทตามกฎหมายของตระกูล',
        distributionRule: 'EQUAL_FAMILY',
        willStatus: 'INTESTATE',
        willMode: 'INTESTATE_DEFAULT',
        customHeirShares: [],
        specificAssetBequests: {},
        specificBusinessBequests: {},
        charitySharePct: 0,
        orgSuccessionNominations: {},
      };
    }

    const plan = state.inheritancePlan;
    if (!plan.willMode) {
      plan.willMode = this.mapLegacyRuleToWillMode(plan);
    }
    if (!plan.willStatus) {
      plan.willStatus =
        plan.willMode === 'INTESTATE_DEFAULT' && plan.distributionRule === 'EQUAL_FAMILY'
          ? 'INTESTATE'
          : 'VALID_WILL';
    }
    if (!Array.isArray(plan.customHeirShares)) plan.customHeirShares = [];
    if (!plan.specificAssetBequests) plan.specificAssetBequests = {};
    if (!plan.specificBusinessBequests) plan.specificBusinessBequests = {};
    if (typeof plan.charitySharePct !== 'number') plan.charitySharePct = 0;
    if (!plan.orgSuccessionNominations) plan.orgSuccessionNominations = {};

    return plan;
  }

  /**
   * Finds real direct children of the active player (respecting explicit parentIds so grandchildren are never misclassified).
   */
  private static findDirectChildren(state: GameState): NPCEntity[] {
    const activeCharId = state.character.characterId || `char_founder_${state.seed}`;
    const result: NPCEntity[] = [];
    const seen = new Set<string>();

    for (const npc of state.npcs || []) {
      if (seen.has(npc.id)) continue;
      const pIds = npc.parentIds || [];
      const isDirectByParent = pIds.includes('player') || pIds.includes(activeCharId);
      const isLegacyDirect =
        pIds.length === 0 &&
        (npc.role === 'child' || (state.childrenIds || []).includes(npc.id));
      if (isDirectByParent || isLegacyDirect) {
        seen.add(npc.id);
        result.push(npc);
      }
    }
    return result;
  }

  /**
   * Discovers REAL living legal heirs in authentic succession order:
   * 1. Living Spouse
   * 2. Living Direct Children (oldest first)
   * 3. Living Grandchildren representing a DECEASED direct child (สิทธิรับมรดกแทนที่)
   * 4. Living Siblings (ONLY if zero living spouse and zero living direct descendants)
   * NEVER fabricates fake heirs.
   */
  public static getLivingLegalHeirs(state: GameState): ResolvedHeirEntry[] {
    const heirs: ResolvedHeirEntry[] = [];
    const seen = new Set<string>();

    const livingSpouse = (state.npcs || []).find(
      (n) => n.alive && (n.role === 'spouse' || n.spouseId === 'player' || n.spouseId === state.character.characterId)
    );
    if (livingSpouse) {
      seen.add(livingSpouse.id);
      heirs.push({
        npc: livingSpouse,
        priorityGroup: 'SPOUSE',
        relationLabelThai: 'คู่สมรส',
      });
    }

    const directChildren = this.findDirectChildren(state).sort(
      (a, b) => (b.ageMonths || 0) - (a.ageMonths || 0)
    );
    const livingChildren = directChildren.filter((c) => c.alive);
    for (const child of livingChildren) {
      if (seen.has(child.id)) continue;
      seen.add(child.id);
      heirs.push({
        npc: child,
        priorityGroup: 'CHILD',
        relationLabelThai: child.gender === 'male' ? 'บุตรชาย' : child.gender === 'female' ? 'บุตรสาว' : 'บุตร',
      });
    }

    // Representation right (รับมรดกแทนที่): living children of a DECEASED direct child
    const deceasedChildren = directChildren.filter((c) => !c.alive);
    for (const deadChild of deceasedChildren) {
      const grandchildren = (state.npcs || [])
        .filter(
          (n) =>
            n.alive &&
            !seen.has(n.id) &&
            ((n.parentIds || []).includes(deadChild.id) ||
              (deadChild.childrenIds || []).includes(n.id))
        )
        .sort((a, b) => (b.ageMonths || 0) - (a.ageMonths || 0));

      for (const gc of grandchildren) {
        seen.add(gc.id);
        heirs.push({
          npc: gc,
          priorityGroup: 'GRANDCHILD_REP',
          relationLabelThai:
            gc.gender === 'male'
              ? 'หลานชาย (รับมรดกแทนที่)'
              : gc.gender === 'female'
              ? 'หลานสาว (รับมรดกแทนที่)'
              : 'หลาน (รับมรดกแทนที่)',
        });
      }
    }

    // Fallback to living siblings ONLY when there is no living spouse and no living descendants
    if (heirs.length === 0) {
      const livingSiblings = (state.npcs || [])
        .filter((n) => n.alive && n.role === 'sibling' && !seen.has(n.id))
        .sort((a, b) => (b.ageMonths || 0) - (a.ageMonths || 0));
      for (const sib of livingSiblings) {
        seen.add(sib.id);
        heirs.push({
          npc: sib,
          priorityGroup: 'SIBLING',
          relationLabelThai: 'พี่/น้องร่วมสายเลือด',
        });
      }
    }

    return heirs;
  }

  /**
   * World-authentic progressive Estate Tax calculation.
   * Small & modest estates stay 100% tax-free (preserving Gen-1 / 9.7A starter estate behavior).
   */
  public static calculateEstateTax(
    grossTaxableEstate: number,
    worldType: WorldType
  ): EstateTaxCalculation {
    const taxableBase = Math.max(0, Math.floor(grossTaxableEstate));
    const isIsekai = worldType === 'isekai';
    const jurisdictionLabelThai = isIsekai
      ? 'ภาษีสืบมรดกราชสำนักและขุนนาง'
      : 'ภาษีมรดกมหานครและสมาคมฮันเตอร์';

    const brackets = isIsekai
      ? [
          { upTo: 25000, rate: 0, label: 'ได้รับการยกเว้นภาษีมรดก (ไม่เกิน 25,000)' },
          { upTo: 100000, rate: 0.05, label: 'ขั้นฐานะคหบดี (5% ส่วนเกิน 25,000)' },
          { upTo: 300000, rate: 0.1, label: 'ขั้นตระกูลขุนนางมั่งคั่ง (10% ส่วนเกิน 100,000)' },
          { upTo: Infinity, rate: 0.15, label: 'ขั้นมหาตระกูลแห่งอาณาจักร (15% ส่วนเกิน 300,000)' },
        ]
      : [
          { upTo: 30000, rate: 0, label: 'ได้รับการยกเว้นภาษีมรดก (ไม่เกิน 30,000)' },
          { upTo: 120000, rate: 0.06, label: 'ขั้นทรัพย์สินระดับกลาง-สูง (6% ส่วนเกิน 30,000)' },
          { upTo: 350000, rate: 0.12, label: 'ขั้นตระกูลผู้มีอันจะกิน (12% ส่วนเกิน 120,000)' },
          { upTo: Infinity, rate: 0.18, label: 'ขั้นมหาเศรษฐีและตระกูลฮันเตอร์ระดับสูง (18% ส่วนเกิน 350,000)' },
        ];

    const exemptionThreshold = brackets[0].upTo;
    let remaining = taxableBase;
    let prevCap = 0;
    let totalTax = 0;
    let activeLabel = brackets[0].label;

    for (const b of brackets) {
      if (remaining <= 0) break;
      const span = b.upTo === Infinity ? remaining : Math.min(remaining, b.upTo - prevCap);
      if (span > 0) {
        totalTax += span * b.rate;
        if (taxableBase > prevCap) {
          activeLabel = b.label;
        }
        remaining -= span;
      }
      prevCap = b.upTo;
    }

    const taxAmount = Math.floor(totalTax);
    const taxableExcess = Math.max(0, taxableBase - exemptionThreshold);
    const effectiveRatePct =
      taxableBase > 0 ? Number(((taxAmount / taxableBase) * 100).toFixed(2)) : 0;

    return {
      jurisdictionLabelThai,
      grossTaxableEstate: taxableBase,
      exemptionThreshold,
      taxableExcess,
      effectiveRatePct,
      taxAmount,
      bracketLabelThai: activeLabel,
    };
  }

  /**
   * Computes normalized cash allocation shares (summing strictly to <= 100%, with charityPct separated)
   * across real living heirs for any WillMode or Intestate legal rule.
   */
  private static computeCashShareWeights(
    state: GameState,
    plan: InheritancePlanState,
    legalHeirs: ResolvedHeirEntry[]
  ): {
    heirShares: Array<{ entry: ResolvedHeirEntry; sharePct: number }>;
    charityPct: number;
    effectiveMode: WillDistributionMode;
  } {
    const mode = this.mapLegacyRuleToWillMode(plan);
    const npcById = new Map<string, NPCEntity>((state.npcs || []).map((n) => [n.id, n]));

    if (legalHeirs.length === 0) {
      if (mode === 'CHARITY_AND_GUILD' || (plan.charitySharePct || 0) > 0) {
        return { heirShares: [], charityPct: 100, effectiveMode: mode };
      }
      return { heirShares: [], charityPct: 0, effectiveMode: mode };
    }

    const spouses = legalHeirs.filter((h) => h.priorityGroup === 'SPOUSE');
    const descendants = legalHeirs.filter(
      (h) => h.priorityGroup === 'CHILD' || h.priorityGroup === 'GRANDCHILD_REP'
    );

    if (mode === 'DESIGNATED_HEIR') {
      const targetId = plan.primaryHeirNpcId;
      const matched = targetId ? legalHeirs.find((h) => h.npc.id === targetId) : undefined;
      if (matched) {
        const charity = this.clamp(Math.round(plan.charitySharePct || 0), 0, 50);
        return {
          heirShares: [{ entry: matched, sharePct: 100 - charity }],
          charityPct: charity,
          effectiveMode: mode,
        };
      }
      // If designated heir is another living NPC (e.g. non-heir relative or friend)
      const livingNamed = targetId ? npcById.get(targetId) : undefined;
      if (livingNamed && livingNamed.alive) {
        const charity = this.clamp(Math.round(plan.charitySharePct || 0), 0, 50);
        return {
          heirShares: [
            {
              entry: {
                npc: livingNamed,
                priorityGroup: 'SIBLING',
                relationLabelThai: 'ผู้รับพินัยกรรมที่ระบุชื่อ',
              },
              sharePct: 100 - charity,
            },
          ],
          charityPct: charity,
          effectiveMode: mode,
        };
      }
    }

    if (mode === 'PRIMOGENITURE') {
      const pool = descendants.length > 0 ? descendants : legalHeirs;
      const eldest = pool[0];
      const others = legalHeirs.filter((h) => h.npc.id !== eldest.npc.id);
      if (others.length === 0) {
        return { heirShares: [{ entry: eldest, sharePct: 100 }], charityPct: 0, effectiveMode: mode };
      }
      const otherEach = Number((30 / others.length).toFixed(2));
      return {
        heirShares: [
          { entry: eldest, sharePct: 70 },
          ...others.map((o) => ({ entry: o, sharePct: otherEach })),
        ],
        charityPct: 0,
        effectiveMode: mode,
      };
    }

    if (mode === 'SPOUSE_THEN_CHILDREN') {
      if (spouses.length > 0 && descendants.length > 0) {
        const descEach = Number((50 / descendants.length).toFixed(2));
        return {
          heirShares: [
            { entry: spouses[0], sharePct: 50 },
            ...descendants.map((d) => ({ entry: d, sharePct: descEach })),
          ],
          charityPct: 0,
          effectiveMode: mode,
        };
      }
    }

    if (mode === 'EQUAL_CHILDREN' && descendants.length > 0) {
      const each = Number((100 / descendants.length).toFixed(2));
      return {
        heirShares: descendants.map((d) => ({ entry: d, sharePct: each })),
        charityPct: 0,
        effectiveMode: mode,
      };
    }

    if (mode === 'CHARITY_AND_GUILD') {
      const charityPct = this.clamp(Math.round(plan.charitySharePct || 50), 20, 100);
      const remaining = 100 - charityPct;
      if (remaining <= 0) {
        return { heirShares: [], charityPct: 100, effectiveMode: mode };
      }
      const each = Number((remaining / legalHeirs.length).toFixed(2));
      return {
        heirShares: legalHeirs.map((h) => ({ entry: h, sharePct: each })),
        charityPct,
        effectiveMode: mode,
      };
    }

    if (mode === 'CUSTOM_SHARES' && (plan.customHeirShares || []).length > 0) {
      const charityPct = this.clamp(Math.round(plan.charitySharePct || 0), 0, 100);
      const validCustom: Array<{ entry: ResolvedHeirEntry; rawPct: number }> = [];
      for (const alloc of plan.customHeirShares || []) {
        if (alloc.isDisinherited || alloc.sharePct <= 0) continue;
        const foundLegal = legalHeirs.find((h) => h.npc.id === alloc.heirNpcId);
        if (foundLegal) {
          validCustom.push({ entry: foundLegal, rawPct: alloc.sharePct });
        } else {
          const npc = npcById.get(alloc.heirNpcId);
          if (npc && npc.alive) {
            validCustom.push({
              entry: {
                npc,
                priorityGroup: 'SIBLING',
                relationLabelThai: alloc.relationLabelThai || 'ผู้รับพินัยกรรม',
              },
              rawPct: alloc.sharePct,
            });
          }
        }
      }
      const rawSum = validCustom.reduce((s, x) => s + x.rawPct, 0);
      if (rawSum > 0) {
        const availableForHeirs = Math.max(0, 100 - charityPct);
        return {
          heirShares: validCustom.map((x) => ({
            entry: x.entry,
            sharePct: Number(((x.rawPct / rawSum) * availableForHeirs).toFixed(2)),
          })),
          charityPct,
          effectiveMode: mode,
        };
      }
    }

    // Default / Intestate Legal Split: equal shares across spouse + direct children/representatives
    const each = Number((100 / legalHeirs.length).toFixed(2));
    return {
      heirShares: legalHeirs.map((h) => ({ entry: h, sharePct: each })),
      charityPct: 0,
      effectiveMode: mode === 'INTESTATE_DEFAULT' ? 'INTESTATE_DEFAULT' : mode,
    };
  }

  /**
   * Deterministic Legal Heir Dispute risk evaluator.
   * Disputes only arise when a VALID WILL leaves close living immediate heirs (spouse/children)
   * with <10% of a substantial estate (>15,000) while favoring another party or charity.
   */
  public static evaluateDisputeRisk(
    state: GameState,
    plan: InheritancePlanState,
    legalHeirs: ResolvedHeirEntry[],
    heirShares: Array<{ entry: ResolvedHeirEntry; sharePct: number }>,
    charityPct: number,
    netEstateEstimate: number
  ): {
    severity: EstateDisputeSeverity;
    reasonThai: string;
    challengers: ResolvedHeirEntry[];
  } {
    const usedWill = plan.willStatus === 'VALID_WILL' && plan.willMode !== 'INTESTATE_DEFAULT';
    const immediateFamily = legalHeirs.filter(
      (h) => h.priorityGroup === 'SPOUSE' || h.priorityGroup === 'CHILD'
    );

    if (!usedWill || immediateFamily.length < 2 || netEstateEstimate < 15000) {
      return {
        severity: 'NONE',
        reasonThai: 'ไม่มีความเสี่ยงข้อพิพาททางกฎหมาย (สัดส่วนมรดกเป็นธรรมหรือเป็นไปตามกฎหมายมรดก)',
        challengers: [],
      };
    }

    const shareMap = new Map<string, number>();
    for (const s of heirShares) {
      shareMap.set(s.entry.npc.id, s.sharePct);
    }

    const aggrieved = immediateFamily.filter((h) => (shareMap.get(h.npc.id) || 0) < 10);
    if (aggrieved.length === 0) {
      return {
        severity: 'NONE',
        reasonThai: 'ทายาทสายตรงทุกคนได้รับส่วนแบ่งอย่างเหมาะสม ไม่พบข้อพิพาท',
        challengers: [],
      };
    }

    const maxShare = Math.max(charityPct, ...heirShares.map((s) => s.sharePct), 0);
    if (maxShare >= 80 && netEstateEstimate >= 50000) {
      return {
        severity: 'HIGH',
        reasonThai: `พินัยกรรมตัดสิทธิ์หรือแบ่งส่วนแบ่งน้อยกว่า 10% ให้ทายาทใกล้ชิด (${aggrieved
          .map((a) => a.npc.name)
          .join(', ')}) ในกองมรดกมูลค่าสูง`,
        challengers: aggrieved,
      };
    }
    if (maxShare >= 65 || charityPct >= 50) {
      return {
        severity: 'MODERATE',
        reasonThai: `สัดส่วนพินัยกรรมแตกต่างกันมาก อาจเกิดการร้องคัดค้านโดย ${aggrieved
          .map((a) => a.npc.name)
          .join(', ')}`,
        challengers: aggrieved,
      };
    }
    return {
      severity: 'LOW',
      reasonThai: `มีความตึงเครียดเล็กน้อยในครอบครัวจากส่วนแบ่งที่ไม่เท่ากัน (${aggrieved
        .map((a) => a.npc.name)
        .join(', ')})`,
      challengers: aggrieved,
    };
  }

  /**
   * Player Action: Draft or Update Will cleanly with full validation.
   */
  public static updateWill(
    state: GameState,
    params: {
      willMode: WillDistributionMode;
      primaryHeirNpcId?: string | null;
      customHeirShares?: Array<{ heirNpcId: string; sharePct: number; isDisinherited?: boolean }>;
      specificAssetBequests?: Record<string, string>;
      specificBusinessBequests?: Record<string, string>;
      charitySharePct?: number;
      personalMessageThai?: string;
      orgSuccessionNominations?: Record<string, string>;
    }
  ): { success: boolean; message: string } {
    if (!state.character.alive || state.status === 'DEAD') {
      return { success: false, message: 'ไม่สามารถแก้ไขพินัยกรรมได้เมื่อตัวละครเสียชีวิตแล้ว' };
    }
    if (TimeEngine.getAgeYears(state.character.ageMonths) < 15) {
      return { success: false, message: 'ต้องมีอายุอย่างน้อย 15 ปีจึงจะจัดทำพินัยกรรมที่มีผลทางกฎหมายได้' };
    }

    const plan = this.ensureInheritancePlanState(state);
    const npcById = new Map<string, NPCEntity>((state.npcs || []).map((n) => [n.id, n]));
    const legalHeirs = this.getLivingLegalHeirs(state);

    // Validate designated heir if required
    if (params.willMode === 'DESIGNATED_HEIR') {
      const target = params.primaryHeirNpcId ? npcById.get(params.primaryHeirNpcId) : undefined;
      if (!target || !target.alive) {
        return {
          success: false,
          message: 'กรุณาเลือกทายาทหรือผู้รับพินัยกรรมที่ยังมีชีวิตอยู่',
        };
      }
    }

    // Validate custom shares if CUSTOM_SHARES
    let normalizedCustom: WillHeirAllocation[] = [];
    const charityPct = this.clamp(Math.round(params.charitySharePct ?? plan.charitySharePct ?? 0), 0, 100);
    if (params.willMode === 'CUSTOM_SHARES') {
      const incoming = params.customHeirShares || [];
      let sum = 0;
      for (const row of incoming) {
        const npc = npcById.get(row.heirNpcId);
        if (!npc || !npc.alive) continue;
        const pct = row.isDisinherited ? 0 : this.clamp(Math.round(row.sharePct), 0, 100);
        sum += pct;
        const legal = legalHeirs.find((h) => h.npc.id === npc.id);
        normalizedCustom.push({
          heirNpcId: npc.id,
          heirName: npc.name,
          relationLabelThai: legal?.relationLabelThai || 'ผู้รับพินัยกรรม',
          sharePct: pct,
          isDisinherited: Boolean(row.isDisinherited),
        });
      }
      if (sum + charityPct <= 0) {
        return {
          success: false,
          message: 'กรุณากำหนดสัดส่วนพินัยกรรมอย่างน้อย 1% ให้ทายาทหรือการกุศล',
        };
      }
      if (sum + charityPct > 100) {
        return {
          success: false,
          message: `ผลรวมสัดส่วนพินัยกรรมและสาธารณกุศล (${sum + charityPct}%) ต้องไม่เกิน 100%`,
        };
      }
    }

    // Validate specific asset & business bequests against real owned records & living NPCs
    const validAssetBequests: Record<string, string> = {};
    const ownedAssetIds = new Set((state.assets || []).map((a) => a.id));
    for (const [assetId, heirId] of Object.entries(
      params.specificAssetBequests ?? plan.specificAssetBequests ?? {}
    )) {
      if (!heirId) continue;
      const npc = npcById.get(heirId);
      if (ownedAssetIds.has(assetId) && npc && npc.alive) {
        validAssetBequests[assetId] = heirId;
      }
    }

    const validBusinessBequests: Record<string, string> = {};
    const ownedBizIds = new Set(
      (state.businessRegistry || [])
        .filter((b) => b.status !== 'BANKRUPT' && b.status !== 'SOLD' && b.playerOwnershipPct > 0)
        .map((b) => b.id)
    );
    for (const [bizId, heirId] of Object.entries(
      params.specificBusinessBequests ?? plan.specificBusinessBequests ?? {}
    )) {
      if (!heirId) continue;
      const npc = npcById.get(heirId);
      if (ownedBizIds.has(bizId) && npc && npc.alive) {
        validBusinessBequests[bizId] = heirId;
      }
    }

    // Validate organization hereditary nominations (strictly check org exists and player is leader)
    const validOrgNominations: Record<string, string> = {};
    for (const [orgId, heirId] of Object.entries(
      params.orgSuccessionNominations ?? plan.orgSuccessionNominations ?? {}
    )) {
      if (!heirId) continue;
      const org = state.organizations?.[orgId];
      const npc = npcById.get(heirId);
      if (org && org.leaderActorId === 'player' && npc && npc.alive) {
        validOrgNominations[orgId] = heirId;
      }
    }

    const tick = state.worldMonth ?? state.tick ?? 0;
    const primaryNpc = params.primaryHeirNpcId ? npcById.get(params.primaryHeirNpcId) : undefined;

    plan.willMode = params.willMode;
    plan.willStatus = params.willMode === 'INTESTATE_DEFAULT' ? 'INTESTATE' : 'VALID_WILL';
    plan.distributionRule = this.mapWillModeToLegacyRule(params.willMode);
    if (plan.willStatus === 'VALID_WILL') {
      if (plan.willWrittenAtWorldMonth === undefined) {
        plan.willWrittenAtWorldMonth = tick;
      }
      plan.willLastUpdatedAtWorldMonth = tick;
    }

    if (primaryNpc && primaryNpc.alive) {
      plan.primaryHeirNpcId = primaryNpc.id;
      plan.primaryHeirName = primaryNpc.name;
    } else if (params.primaryHeirNpcId === null) {
      plan.primaryHeirNpcId = null;
      plan.primaryHeirName = 'ทายาทตามกฎหมายของตระกูล';
    }

    if (params.willMode === 'CUSTOM_SHARES') {
      plan.customHeirShares = normalizedCustom;
    }
    plan.specificAssetBequests = validAssetBequests;
    plan.specificBusinessBequests = validBusinessBequests;
    plan.charitySharePct =
      params.willMode === 'CHARITY_AND_GUILD'
        ? Math.max(20, charityPct)
        : params.willMode === 'CUSTOM_SHARES' || params.willMode === 'DESIGNATED_HEIR'
        ? charityPct
        : 0;
    if (typeof params.personalMessageThai === 'string') {
      plan.personalMessageThai = params.personalMessageThai.trim().slice(0, 180);
    }
    plan.orgSuccessionNominations = validOrgNominations;

    return {
      success: true,
      message:
        plan.willStatus === 'VALID_WILL'
          ? `บันทึกพินัยกรรม (${WILL_MODE_LABELS_THAI[params.willMode]}) เรียบร้อยแล้ว`
          : 'เปลี่ยนกลับไปใช้การแบ่งมรดกตามกฎหมาย (ไม่มีพินัยกรรม) เรียบร้อยแล้ว',
    };
  }

  /**
   * Player Action: Revoke Will and return to Intestate Legal Succession.
   */
  public static revokeWill(state: GameState): { success: boolean; message: string } {
    if (!state.character.alive || state.status === 'DEAD') {
      return { success: false, message: 'ไม่สามารถเพิกถอนพินัยกรรมได้เมื่อตัวละครเสียชีวิตแล้ว' };
    }
    const plan = this.ensureInheritancePlanState(state);
    plan.willStatus = 'INTESTATE';
    plan.willMode = 'INTESTATE_DEFAULT';
    plan.distributionRule = 'EQUAL_FAMILY';
    plan.customHeirShares = [];
    plan.specificAssetBequests = {};
    plan.specificBusinessBequests = {};
    plan.charitySharePct = 0;
    plan.personalMessageThai = undefined;
    plan.orgSuccessionNominations = {};
    return {
      success: true,
      message: 'เพิกถอนพินัยกรรมแล้ว — หากเกิดเหตุไม่คาดฝัน มรดกจะแบ่งตามกฎหมายมรดกโดยอัตโนมัติ',
    };
  }

  /**
   * Governance-authentic Organization Succession on player death.
   * Respects Phase 9.3 governance models strictly:
   * - HEREDITARY: honors nominated living adult heir (age >= 18) if designated/primary heir, else falls back to Phase 9.3 council/member succession.
   * - SHAREHOLDER_LED: transfers player's org ownershipSharePct to heir first, then runs shareholder-weighted governance selection.
   * - COUNCIL_LED / ELECTED_LEADERSHIP / APPOINTED_LEADERSHIP / FOUNDER_LED: NEVER auto-inherits leadership to children; runs Phase 9.3 governance succession strictly!
   */
  public static executeOrganizationDeathSuccession(
    state: GameState
  ): OrganizationSuccessionOutcome[] {
    const plan = this.ensureInheritancePlanState(state);
    const outcomes: OrganizationSuccessionOutcome[] = [];
    const playerMems = Phase93OrganizationEngine.getPlayerActiveMemberships(state);
    const legalHeirs = this.getLivingLegalHeirs(state);
    const npcById = new Map<string, NPCEntity>((state.npcs || []).map((n) => [n.id, n]));

    for (const mem of playerMems) {
      mem.status = 'DECEASED';
      const org = state.organizations?.[mem.organizationId];
      if (!org) continue;

      // Transfer shareholder equity if player owned org shares in a SHAREHOLDER_LED or HEREDITARY org
      const nominatedId =
        plan.orgSuccessionNominations?.[org.organizationId] || plan.primaryHeirNpcId || null;
      const nominatedNpc = nominatedId ? npcById.get(nominatedId) : undefined;
      const fallbackHeirNpc = legalHeirs[0]?.npc;
      const equityRecipient =
        nominatedNpc && nominatedNpc.alive ? nominatedNpc : fallbackHeirNpc;

      if (mem.ownershipSharePct > 0 && equityRecipient && equityRecipient.alive) {
        const existingHeirMem = Phase93OrganizationEngine.getMembership(
          state,
          org.organizationId,
          equityRecipient.id
        );
        if (existingHeirMem && existingHeirMem.status === 'ACTIVE') {
          existingHeirMem.ownershipSharePct = Math.min(
            100,
            existingHeirMem.ownershipSharePct + mem.ownershipSharePct
          );
        }
        mem.ownershipSharePct = 0;
      }

      if (org.leaderActorId !== 'player') continue;

      const gov = org.governanceModel;
      const govRuleThai = GOVERNANCE_SUCCESSION_LABELS_THAI[gov] || gov;

      // Case 1: Strict HEREDITARY governance -> honor ONLY explicitly nominated living adult (age >= 18) heir in an active Will
      const explicitOrgNomId =
        plan.willStatus === 'VALID_WILL' ? plan.orgSuccessionNominations?.[org.organizationId] : undefined;
      const explicitOrgNomNpc = explicitOrgNomId ? npcById.get(explicitOrgNomId) : undefined;
      if (gov === 'HEREDITARY') {
        const adultCandidate =
          explicitOrgNomNpc &&
          explicitOrgNomNpc.alive &&
          TimeEngine.getAgeYears(explicitOrgNomNpc.ageMonths) >= 18
            ? explicitOrgNomNpc
            : undefined;

        if (adultCandidate) {
          const leaderPos =
            org.positions.find((p) => p.isLeader) || org.positions[org.positions.length - 1];
          let heirMem = Phase93OrganizationEngine.getMembership(
            state,
            org.organizationId,
            adultCandidate.id
          );
          if (!heirMem) {
            heirMem = Phase93OrganizationEngine.createMembershipRecord(
              state,
              org,
              adultCandidate,
              leaderPos,
              Math.max(25, mem.ownershipSharePct)
            );
          } else {
            heirMem.status = 'ACTIVE';
            heirMem.positionId = leaderPos.positionId;
            heirMem.positionTitleThai = leaderPos.titleThai;
            heirMem.tierLevel = leaderPos.tierLevel;
            heirMem.isExecutive = true;
            heirMem.isLeader = true;
            heirMem.permissions = [...leaderPos.permissions];
            heirMem.monthlySalary = Math.max(heirMem.monthlySalary, leaderPos.baseSalary);
            heirMem.lastPromotedTick = state.tick;
          }
          org.leaderActorId = adultCandidate.id;
          org.leaderName = adultCandidate.name;
          org.legitimacy = this.clamp(org.legitimacy - 4, 25, 100);
          if (org.linkedFactionId) {
            const fac = state.world.factions.find((f) => f.id === org.linkedFactionId);
            if (fac) {
              fac.leaderNpcId = adultCandidate.id;
              fac.leaderName = adultCandidate.name;
            }
          }
          (org.history ||= []).unshift({
            id: `oh_${org.organizationId}_${state.tick}_hered`,
            tick: state.tick,
            ageYears: TimeEngine.getAgeYears(state.character.ageMonths),
            category: 'SUCCESSION',
            titleThai: `สืบทอดตำแหน่งผู้นำตามสายเลือด: ${adultCandidate.name}`,
            detailThai: `${state.character.name} ถึงแก่อสัญกรรม · ${adultCandidate.name} ขึ้นดำรงตำแหน่ง ${leaderPos.titleThai} ตามกฎการปกครองแบบสืบทอดสายเลือด`,
            actorIds: [adultCandidate.id],
          });

          outcomes.push({
            organizationId: org.organizationId,
            organizationName: org.name,
            governanceModel: gov,
            governanceRuleThai: govRuleThai,
            nominatedHeirId: nominatedNpc?.id || null,
            nominatedHeirName: nominatedNpc?.name || null,
            newLeaderId: adultCandidate.id,
            newLeaderName: adultCandidate.name,
            honoredHereditaryNomination: true,
            reasonThai: `รับรอง ${adultCandidate.name} ขึ้นเป็นผู้นำตามธรรมเนียมการสืบทอดทางสายเลือด`,
          });
          continue;
        }
      }

      // Case 2: All non-hereditary governance models (or HEREDITARY with no living adult heir) -> Phase 9.3 governance engine
      const res = Phase93OrganizationEngine.handleLeaderSuccession(
        state,
        org,
        `${state.character.name} ถึงแก่อสัญกรรม`
      );
      outcomes.push({
        organizationId: org.organizationId,
        organizationName: org.name,
        governanceModel: gov,
        governanceRuleThai: govRuleThai,
        nominatedHeirId: nominatedNpc?.id || null,
        nominatedHeirName: nominatedNpc?.name || null,
        newLeaderId: res.newLeaderId,
        newLeaderName: res.newLeaderName,
        honoredHereditaryNomination: false,
        reasonThai:
          gov === 'HEREDITARY'
            ? `ไม่มีทายาทบรรลุนิติภาวะรับตำแหน่ง สภาจึงแต่งตั้ง ${res.newLeaderName} แทน`
            : `องค์กรใช้ระบบ "${govRuleThai}" ตำแหน่งผู้นำไม่โอนเป็นมรดกอัตโนมัติ — ${res.newLeaderName} ขึ้นรับตำแหน่งตามกฎองค์กร`,
      });
    }

    return outcomes;
  }

  /**
   * CORE PROBATE PIPELINE (Idempotent per characterId):
   * 1. Creditor Priority Debt Settlement (Cash -> Forced Asset/Business Liquidation -> Legal Write-off)
   * 2. Progressive World Estate Tax
   * 3. Deterministic Legal Heir Disputes & Probate Fees
   * 4. Charity / Guild Bequest
   * 5. Exact Cash, Specific Bequest & Remaining Asset/Business Distribution
   * 6. Conservation Check + Permanent Archival in Dynasty Estate Ledger
   */
  public static executeEstateSettlementOnce(
    state: GameState,
    orgSuccessionOutcomes: OrganizationSuccessionOutcome[] = []
  ): EstateSettlementReport {
    const plan = this.ensureInheritancePlanState(state);
    const activeCharId = state.character.characterId || `char_founder_${state.seed}`;

    // Strict Idempotency Guard
    if (
      plan.lastEstateAudit &&
      plan.lastEstateAudit.executedForCharacterId === activeCharId
    ) {
      if (
        orgSuccessionOutcomes.length > 0 &&
        plan.lastEstateAudit.orgSuccessionOutcomes.length === 0
      ) {
        plan.lastEstateAudit.orgSuccessionOutcomes = orgSuccessionOutcomes;
        if (plan.executedAtDeath) {
          plan.executedAtDeath.orgSuccessionOutcomes = orgSuccessionOutcomes;
        }
      }
      return plan.lastEstateAudit;
    }

    const tick = state.worldMonth ?? state.tick ?? 0;
    const pf = state.personalFinances;
    const grossLiquidCash = Math.max(
      0,
      Math.floor((pf?.cash ?? state.character.stats.money ?? 0) + (pf?.savings ?? 0))
    );

    const activeAssets: PropertyAssetRecord[] = [...(state.assets || [])];
    const activeBusinesses: BusinessEnterpriseRecord[] = (state.businessRegistry || []).filter(
      (b) => b.status !== 'BANKRUPT' && b.status !== 'SOLD' && b.playerOwnershipPct > 0
    );

    const grossAssetValue = activeAssets.reduce((s, a) => s + this.estimateAssetOwnedValue(a), 0);
    const grossBusinessValue = activeBusinesses.reduce(
      (s, b) => s + this.estimateBusinessEquityValue(b),
      0
    );
    const grossEstateValue = grossLiquidCash + grossAssetValue + grossBusinessValue;

    // ---------------------------------------------------------
    // STEP 1: CREDITOR-FIRST DEBT SETTLEMENT & FORCED LIQUIDATION
    // ---------------------------------------------------------
    const activeDebts = (state.debts || [])
      .filter((d) => d.remainingBalance > 0 && d.status !== 'PAID_OFF')
      .sort((a, b) => b.remainingBalance - a.remainingBalance);

    const totalDebtsBeforeSettlement = activeDebts.reduce(
      (s, d) => s + Math.max(0, Math.floor(d.remainingBalance)),
      0
    );

    let availableCash = grossLiquidCash;
    let debtsSettledFromCash = 0;
    let debtsSettledFromLiquidation = 0;
    let liquidationProceeds = 0;
    let unpaidDebtWrittenOff = 0;
    const debtLines: EstateDebtSettlementLine[] = [];
    const liquidatedAssetNames: string[] = [];
    const liquidatedBusinessNames: string[] = [];
    const liquidatedAssetIds = new Set<string>();
    const liquidatedBusinessIds = new Set<string>();

    // Helper: liquidate assets/businesses at 80% forced-sale value until neededCash is raised
    const liquidateToCover = (needed: number): number => {
      let raised = 0;
      const liquidityOrder: Record<string, number> = { HIGH: 0, MEDIUM: 1, LOW: 2 };
      const sortedAssets = activeAssets
        .filter((a) => !liquidatedAssetIds.has(a.id))
        .sort(
          (a, b) =>
            (a.category === 'Housing' ? 1 : 0) - (b.category === 'Housing' ? 1 : 0) ||
            (liquidityOrder[a.liquidity] ?? 1) - (liquidityOrder[b.liquidity] ?? 1)
        );

      for (const asset of sortedAssets) {
        if (raised >= needed) break;
        const saleProceeds = Math.max(1, Math.floor(this.estimateAssetOwnedValue(asset) * 0.8));
        liquidatedAssetIds.add(asset.id);
        liquidatedAssetNames.push(`${asset.name} (ขายชำระหนี้ ${saleProceeds.toLocaleString()})`);
        raised += saleProceeds;
        liquidationProceeds += saleProceeds;
      }

      if (raised < needed) {
        const remainingBiz = activeBusinesses.filter((b) => !liquidatedBusinessIds.has(b.id));
        for (const biz of remainingBiz) {
          if (raised >= needed) break;
          const saleProceeds = Math.max(1, Math.floor(this.estimateBusinessEquityValue(biz) * 0.8));
          liquidatedBusinessIds.add(biz.id);
          liquidatedBusinessNames.push(`${biz.name} (ขายกิจการชำระหนี้ ${saleProceeds.toLocaleString()})`);
          biz.status = 'SOLD';
          biz.playerOwnershipPct = 0;
          biz.ownerIds = biz.ownerIds.filter((id) => id !== 'player');
          raised += saleProceeds;
          liquidationProceeds += saleProceeds;
        }
      }
      return raised;
    };

    for (const debt of activeDebts) {
      const orig = Math.max(0, Math.floor(debt.remainingBalance));
      const paidFromCash = Math.min(availableCash, orig);
      availableCash -= paidFromCash;
      debtsSettledFromCash += paidFromCash;

      let remaining = orig - paidFromCash;
      let paidFromLiq = 0;

      if (remaining > 0) {
        const raised = liquidateToCover(remaining);
        paidFromLiq = Math.min(raised, remaining);
        debtsSettledFromLiquidation += paidFromLiq;
        remaining -= paidFromLiq;
        const surplusFromSale = raised - paidFromLiq;
        if (surplusFromSale > 0) {
          availableCash += surplusFromSale;
        }
      }

      const writtenOff = Math.max(0, remaining);
      unpaidDebtWrittenOff += writtenOff;

      debt.remainingBalance = 0;
      debt.status = 'PAID_OFF';

      debtLines.push({
        debtId: debt.id,
        debtTitle: debt.name,
        originalBalance: orig,
        paidFromCash,
        paidFromLiquidation: paidFromLiq,
        writtenOff,
        status:
          writtenOff === 0
            ? paidFromLiq > 0
              ? 'PAID_BY_LIQUIDATION'
              : 'PAID_FROM_CASH'
            : paidFromCash + paidFromLiq > 0
            ? 'PARTIAL_WRITTEN_OFF'
            : 'UNCOVERED_WRITTEN_OFF',
      });
    }

    // Remove liquidated assets from state.assets & ownership records cleanly
    if (liquidatedAssetIds.size > 0) {
      state.assets = (state.assets || []).filter((a) => !liquidatedAssetIds.has(a.id));
      for (const rec of state.ownershipRecords || []) {
        if (liquidatedAssetIds.has(rec.entityId) || liquidatedBusinessIds.has(rec.entityId)) {
          rec.owners = rec.owners.filter((o) => o.ownerId !== 'player');
        }
      }
    }

    const survivingAssets = activeAssets.filter((a) => !liquidatedAssetIds.has(a.id));
    const survivingBusinesses = activeBusinesses.filter((b) => !liquidatedBusinessIds.has(b.id));
    const survivingNonCashValue =
      survivingAssets.reduce((s, a) => s + this.estimateAssetOwnedValue(a), 0) +
      survivingBusinesses.reduce((s, b) => s + this.estimateBusinessEquityValue(b), 0);

    // ---------------------------------------------------------
    // STEP 2: PROGRESSIVE ESTATE TAX
    // ---------------------------------------------------------
    const netTaxableEstate = Math.max(0, availableCash + survivingNonCashValue);
    const rawTax = this.calculateEstateTax(netTaxableEstate, state.character.world);
    const actualTaxPaid = Math.min(availableCash, rawTax.taxAmount);
    availableCash -= actualTaxPaid;
    const estateTax: EstateTaxCalculation = {
      ...rawTax,
      taxAmount: actualTaxPaid,
    };

    // ---------------------------------------------------------
    // STEP 3: IDENTIFY REAL HEIRS & EVALUATE LEGAL DISPUTES
    // ---------------------------------------------------------
    const legalHeirs = this.getLivingLegalHeirs(state);
    const { heirShares, charityPct, effectiveMode } = this.computeCashShareWeights(
      state,
      plan,
      legalHeirs
    );

    const usedValidWill = plan.willStatus === 'VALID_WILL' && effectiveMode !== 'INTESTATE_DEFAULT';
    const disputeRisk = this.evaluateDisputeRisk(
      state,
      plan,
      legalHeirs,
      heirShares,
      charityPct,
      availableCash + survivingNonCashValue
    );

    let dispute: EstateDisputeReport = {
      disputeId: `disp_${activeCharId}_${tick}`,
      occurred: false,
      severity: 'NONE',
      challengerIds: [],
      challengerNames: [],
      triggerReasonThai: disputeRisk.reasonThai,
      legalFeeDeducted: 0,
      reputationPenalty: 0,
      relationshipPenalty: 0,
      resolutionThai: 'การแบ่งมรดกดำเนินไปอย่างราบรื่น ไม่มีข้อพิพาททางกฎหมาย',
    };

    if (disputeRisk.severity !== 'NONE' && disputeRisk.challengers.length > 0) {
      const feeRate =
        disputeRisk.severity === 'HIGH'
          ? 0.1
          : disputeRisk.severity === 'MODERATE'
          ? 0.06
          : 0.03;
      const legalFee = Math.min(availableCash, Math.floor(availableCash * feeRate));
      availableCash -= legalFee;

      const relPenalty =
        disputeRisk.severity === 'HIGH' ? 22 : disputeRisk.severity === 'MODERATE' ? 14 : 8;
      const repPenalty =
        disputeRisk.severity === 'HIGH' ? 5 : disputeRisk.severity === 'MODERATE' ? 3 : 1;

      for (const ch of disputeRisk.challengers) {
        ch.npc.trust = this.clamp((ch.npc.trust ?? 50) - relPenalty, -100, 100);
        ch.npc.affection = this.clamp((ch.npc.affection ?? 50) - Math.round(relPenalty * 0.8), -100, 100);
        ch.npc.lifeHistory = [
          ...(ch.npc.lifeHistory || []),
          `ยื่นคัดค้านพินัยกรรมของ ${state.character.name} เนื่องจากสัดส่วนมรดกไม่เป็นธรรม`,
        ];
      }

      if (state.dynastyOverview?.reputation) {
        state.dynastyOverview.reputation.honor = this.clamp(
          state.dynastyOverview.reputation.honor - repPenalty,
          0,
          100
        );
        state.dynastyOverview.reputation.recentChanges.unshift({
          id: `drep_disp_${tick}`,
          worldMonth: tick,
          delta: -repPenalty,
          reasonThai: `ข้อพิพาทพินัยกรรมในกองมรดกของ ${state.character.name}`,
          actorName: state.character.name,
        });
      }

      dispute = {
        disputeId: `disp_${activeCharId}_${tick}`,
        occurred: true,
        severity: disputeRisk.severity,
        challengerIds: disputeRisk.challengers.map((c) => c.npc.id),
        challengerNames: disputeRisk.challengers.map((c) => c.npc.name),
        triggerReasonThai: disputeRisk.reasonThai,
        legalFeeDeducted: legalFee,
        reputationPenalty: repPenalty,
        relationshipPenalty: relPenalty,
        resolutionThai: `ศาลและผู้จัดการมรดกไกล่เกลี่ยข้อพิพาท (หักค่าธรรมเนียมศาล ${legalFee.toLocaleString()} จากกองมรดก และยืนยันเจตนารมณ์พินัยกรรมพร้อมบันทึกความบาดหมางในครอบครัว)`,
      };
    }

    // ---------------------------------------------------------
    // STEP 4: CHARITY / GUILD BEQUEST
    // ---------------------------------------------------------
    const charityDonated =
      charityPct > 0 ? Math.min(availableCash, Math.floor((availableCash * charityPct) / 100)) : 0;
    availableCash -= charityDonated;
    if (charityDonated > 0 && state.dynastyOverview?.reputation) {
      const bonus = Math.min(6, Math.max(1, Math.floor(charityDonated / 5000) + 1));
      state.dynastyOverview.reputation.honor = this.clamp(
        state.dynastyOverview.reputation.honor + bonus,
        0,
        100
      );
      state.dynastyOverview.reputation.recentChanges.unshift({
        id: `drep_charity_${tick}`,
        worldMonth: tick,
        delta: bonus,
        reasonThai: `บริจาคมรดกเพื่อสาธารณกุศล ${charityDonated.toLocaleString()}`,
        actorName: state.character.name,
      });
    }

    // ---------------------------------------------------------
    // STEP 5: EXACT CASH, ASSET & BUSINESS DISTRIBUTION
    // ---------------------------------------------------------
    const netDistributableCash = availableCash;
    const totalHeirWeight = heirShares.reduce((s, h) => s + h.sharePct, 0);

    // Prepare mutable map of recipient distributions (may include specific bequest recipients)
    const distMap = new Map<
      string,
      {
        npc: NPCEntity;
        relation: string;
        sharePctApplied: number;
        cashReceived: number;
        assetsReceived: string[];
        assetIdsReceived: string[];
        businessesReceived: string[];
        businessIdsReceived: string[];
        monthlyMaintenanceInherited: number;
      }
    >();

    const ensureDistEntry = (npc: NPCEntity, relation: string, sharePct = 0) => {
      if (!distMap.has(npc.id)) {
        distMap.set(npc.id, {
          npc,
          relation,
          sharePctApplied: sharePct,
          cashReceived: 0,
          assetsReceived: [],
          assetIdsReceived: [],
          businessesReceived: [],
          businessIdsReceived: [],
          monthlyMaintenanceInherited: 0,
        });
      }
      return distMap.get(npc.id)!;
    };

    let totalCashDistributedToHeirs = 0;
    if (heirShares.length > 0 && totalHeirWeight > 0) {
      let remainingCashToAssign = netDistributableCash;
      heirShares.forEach((h, idx) => {
        const entry = ensureDistEntry(h.entry.npc, h.entry.relationLabelThai, h.sharePct);
        const rawShare =
          idx === heirShares.length - 1
            ? remainingCashToAssign
            : Math.min(
                remainingCashToAssign,
                Math.floor((netDistributableCash * h.sharePct) / totalHeirWeight)
              );
        entry.cashReceived += Math.max(0, rawShare);
        remainingCashToAssign -= Math.max(0, rawShare);
        totalCashDistributedToHeirs += Math.max(0, rawShare);
      });
    }

    const npcById = new Map<string, NPCEntity>((state.npcs || []).map((n) => [n.id, n]));
    const fallbackRecipients = heirShares.map((h) => h.entry.npc);

    // Assign surviving Assets (honoring specificAssetBequests first, then round-robin among heirs)
    const specificAssets = plan.specificAssetBequests || {};
    survivingAssets.forEach((asset, aIdx) => {
      const namedId = usedValidWill ? specificAssets[asset.id] : undefined;
      const namedNpc = namedId ? npcById.get(namedId) : undefined;
      const recipient =
        namedNpc && namedNpc.alive
          ? namedNpc
          : fallbackRecipients.length > 0
          ? fallbackRecipients[aIdx % fallbackRecipients.length]
          : undefined;

      if (!recipient) return;
      const legalRel =
        legalHeirs.find((h) => h.npc.id === recipient.id)?.relationLabelThai || 'ผู้รับพินัยกรรม';
      const entry = ensureDistEntry(recipient, legalRel);
      entry.assetsReceived.push(`${asset.name} (${asset.ownershipShare}%)`);
      entry.assetIdsReceived.push(asset.id);
      entry.monthlyMaintenanceInherited += Math.max(0, asset.monthlyMaintenance || 0);

      const ownRec = (state.ownershipRecords || []).find((o) => o.entityId === asset.id);
      if (ownRec) {
        ownRec.owners = ownRec.owners.map((o) =>
          o.ownerId === 'player'
            ? { ownerId: recipient.id, ownerName: recipient.name, sharePct: o.sharePct }
            : o
        );
      }
    });

    // Assign surviving Businesses (honoring specificBusinessBequests first, then round-robin among heirs)
    const specificBusinesses = plan.specificBusinessBequests || {};
    survivingBusinesses.forEach((biz, bIdx) => {
      const namedId = usedValidWill ? specificBusinesses[biz.id] : undefined;
      const namedNpc = namedId ? npcById.get(namedId) : undefined;
      const recipient =
        namedNpc && namedNpc.alive
          ? namedNpc
          : fallbackRecipients.length > 0
          ? fallbackRecipients[bIdx % fallbackRecipients.length]
          : undefined;

      if (!recipient) return;
      const legalRel =
        legalHeirs.find((h) => h.npc.id === recipient.id)?.relationLabelThai || 'ผู้รับพินัยกรรม';
      const entry = ensureDistEntry(recipient, legalRel);
      entry.businessesReceived.push(`${biz.name} (${biz.playerOwnershipPct}%)`);
      entry.businessIdsReceived.push(biz.id);
      biz.ownerIds = biz.ownerIds.map((id) => (id === 'player' ? recipient.id : id));

      const ownRec = (state.ownershipRecords || []).find((o) => o.entityId === biz.id);
      if (ownRec) {
        ownRec.owners = ownRec.owners.map((o) =>
          o.ownerId === 'player'
            ? { ownerId: recipient.id, ownerName: recipient.name, sharePct: o.sharePct }
            : o
        );
      }
    });

    // Finalize distributions & update living heir NPCs
    const distributions: EstateSettlementReport['distributions'] = [];
    for (const d of distMap.values()) {
      const valueApprox = d.cashReceived + d.assetsReceived.length * 1200 + d.businessesReceived.length * 2500;
      d.npc.stats.wealth = Math.min(
        100,
        (d.npc.stats.wealth || 10) + Math.min(35, Math.round(valueApprox / 120))
      );
      d.npc.lifeHistory = [
        ...(d.npc.lifeHistory || []),
        `ได้รับมรดกจาก ${state.character.name} (เงินสด ${d.cashReceived.toLocaleString()}${
          d.assetsReceived.length > 0 ? ` · ทรัพย์สิน ${d.assetsReceived.length} รายการ` : ''
        }${
          d.businessesReceived.length > 0 ? ` · กิจการ ${d.businessesReceived.length} แห่ง` : ''
        })`,
      ];

      distributions.push({
        heirNpcId: d.npc.id,
        heirName: d.npc.name,
        relation: d.relation,
        sharePctApplied: d.sharePctApplied,
        cashReceived: d.cashReceived,
        assetsReceived: d.assetsReceived,
        assetIdsReceived: d.assetIdsReceived,
        businessesReceived: d.businessesReceived,
        businessIdsReceived: d.businessIdsReceived,
        monthlyMaintenanceInherited: d.monthlyMaintenanceInherited,
        titleOrLegacyReceived:
          d.npc.id === plan.primaryHeirNpcId
            ? `ทายาทผู้สืบทอดหลักของ${state.dynastyOverview?.dynastyName || 'ตระกูล'}`
            : `ทายาทผู้รับมรดก (${d.relation})`,
      });
    }

    // ---------------------------------------------------------
    // STEP 6: STRICT FINANCIAL CONSERVATION CHECK & SUMMARY
    // ---------------------------------------------------------
    const totalInflows = grossLiquidCash + liquidationProceeds;
    const totalOutflows =
      debtsSettledFromCash +
      debtsSettledFromLiquidation +
      estateTax.taxAmount +
      dispute.legalFeeDeducted +
      charityDonated +
      totalCashDistributedToHeirs;
    const conservationVerified = totalOutflows <= totalInflows;

    const totalDebtsPaid = debtsSettledFromCash + debtsSettledFromLiquidation;
    const netDistributedValue = Math.max(0, totalCashDistributedToHeirs + survivingNonCashValue);

    const summaryParts: string[] = [
      `กองมรดกรวม ${grossEstateValue.toLocaleString()} (${
        usedValidWill ? WILL_MODE_LABELS_THAI[effectiveMode] : 'ตามกฎหมายมรดก'
      })`,
    ];
    if (totalDebtsPaid > 0) {
      summaryParts.push(`ชำระหนี้เจ้าหนี้ก่อน ${totalDebtsPaid.toLocaleString()}`);
    }
    if (unpaidDebtWrittenOff > 0) {
      summaryParts.push(`ตัดหนี้สูญหลังขายทรัพย์สิน ${unpaidDebtWrittenOff.toLocaleString()}`);
    }
    if (estateTax.taxAmount > 0) {
      summaryParts.push(`ภาษีมรดก ${estateTax.taxAmount.toLocaleString()}`);
    }
    if (dispute.occurred) {
      summaryParts.push(`ข้อพิพาทพินัยกรรม (ค่าธรรมเนียม ${dispute.legalFeeDeducted.toLocaleString()})`);
    }
    if (charityDonated > 0) {
      summaryParts.push(`สาธารณกุศล ${charityDonated.toLocaleString()}`);
    }
    if (distributions.length > 0) {
      summaryParts.push(
        `ส่งมอบให้ทายาท ${distributions.length} คน (${distributions
          .map((d) => `${d.heirName}: ${d.cashReceived.toLocaleString()}`)
          .join(', ')})`
      );
    } else {
      summaryParts.push('ไม่มีทายาทตามกฎหมายรับมรดก');
    }

    const summaryText = summaryParts.join(' · ');

    const report: EstateSettlementReport = {
      settlementId: `est_${activeCharId}_${tick}`,
      executedForCharacterId: activeCharId,
      deceasedName: state.character.name,
      playedGenerationNumber: state.generationNumber || 1,
      worldMonth: tick,
      usedValidWill,
      willMode: effectiveMode,
      willModeLabelThai: WILL_MODE_LABELS_THAI[effectiveMode],
      personalMessageThai: plan.personalMessageThai,
      grossLiquidCash,
      grossAssetValue,
      grossBusinessValue,
      grossEstateValue,
      totalDebtsBeforeSettlement,
      debtsSettledFromCash,
      debtsSettledFromLiquidation,
      liquidationProceeds,
      unpaidDebtWrittenOff,
      debtLines,
      liquidatedAssetNames,
      liquidatedBusinessNames,
      estateTax,
      charityDonated,
      dispute,
      netDistributableCash,
      totalCashDistributedToHeirs,
      netDistributedValue,
      distributions,
      orgSuccessionOutcomes,
      conservationVerified,
      summaryText,
    };

    // Populate backward-compatible executedAtDeath alongside full Phase 9.7C audit
    plan.lastEstateAudit = report;
    plan.executedAtDeath = {
      executedForCharacterId: activeCharId,
      executedAtWorldMonth: tick,
      grossEstateValue,
      debtsSettledFromEstate: totalDebtsPaid,
      unpaidDebtWrittenOff,
      estateTaxPaid: estateTax.taxAmount,
      legalDisputeFees: dispute.legalFeeDeducted,
      charityDonated,
      assetsLiquidatedForDebt: liquidatedAssetNames,
      businessesLiquidatedForDebt: liquidatedBusinessNames,
      disputeOccurred: dispute.occurred,
      disputeSummaryThai: dispute.occurred ? dispute.resolutionThai : undefined,
      orgSuccessionOutcomes,
      netDistributedValue,
      distributions: distributions.map((d) => ({
        heirNpcId: d.heirNpcId,
        heirName: d.heirName,
        relation: d.relation,
        cashReceived: d.cashReceived,
        assetsReceived: d.assetsReceived,
        assetIdsReceived: d.assetIdsReceived,
        businessesReceived: d.businessesReceived,
        businessIdsReceived: d.businessIdsReceived,
        titleOrLegacyReceived: d.titleOrLegacyReceived,
      })),
      summaryText,
    };

    // Archive permanently into Dynasty Estate Ledger (once per characterId)
    if (state.dynastyOverview) {
      if (!Array.isArray(state.dynastyOverview.dynastyEstateLedger)) {
        state.dynastyOverview.dynastyEstateLedger = [];
      }
      if (
        !state.dynastyOverview.dynastyEstateLedger.some(
          (e) => e.executedForCharacterId === activeCharId
        )
      ) {
        state.dynastyOverview.dynastyEstateLedger.push(report);
      }
    }

    return report;
  }

  /**
   * Builds a live, read-only Estate & Will Preview for the Will Editor UI without mutating any game state.
   */
  public static buildEstatePreview(state: GameState): EstatePreviewSummary {
    const plan = this.ensureInheritancePlanState(state);
    const pf = state.personalFinances;
    const grossLiquidCash = Math.max(
      0,
      Math.floor((pf?.cash ?? state.character.stats.money ?? 0) + (pf?.savings ?? 0))
    );
    const activeAssets = state.assets || [];
    const activeBusinesses = (state.businessRegistry || []).filter(
      (b) => b.status !== 'BANKRUPT' && b.status !== 'SOLD' && b.playerOwnershipPct > 0
    );

    const grossAssetValue = activeAssets.reduce((s, a) => s + this.estimateAssetOwnedValue(a), 0);
    const grossBusinessValue = activeBusinesses.reduce(
      (s, b) => s + this.estimateBusinessEquityValue(b),
      0
    );
    const grossEstateValue = grossLiquidCash + grossAssetValue + grossBusinessValue;
    const totalDebt = (state.debts || [])
      .filter((d) => d.remainingBalance > 0 && d.status !== 'PAID_OFF')
      .reduce((s, d) => s + Math.floor(d.remainingBalance), 0);

    const estimatedLiquidationNeeded = Math.max(0, totalDebt - grossLiquidCash);
    const cashAfterDebt = Math.max(0, grossLiquidCash - totalDebt);
    const estTaxable = Math.max(0, grossEstateValue - totalDebt);
    const estimatedEstateTax = this.calculateEstateTax(estTaxable, state.character.world);
    const cashAfterTax = Math.max(0, cashAfterDebt - Math.min(cashAfterDebt, estimatedEstateTax.taxAmount));

    const legalHeirs = this.getLivingLegalHeirs(state);
    const { heirShares, charityPct, effectiveMode } = this.computeCashShareWeights(
      state,
      plan,
      legalHeirs
    );

    const estimatedCharityDonation =
      charityPct > 0 ? Math.floor((cashAfterTax * charityPct) / 100) : 0;
    const estimatedNetCashForHeirs = Math.max(0, cashAfterTax - estimatedCharityDonation);
    const totalHeirWeight = heirShares.reduce((s, x) => s + x.sharePct, 0);
    const shareByNpcId = new Map(heirShares.map((s) => [s.entry.npc.id, s.sharePct]));

    const usedWill = plan.willStatus === 'VALID_WILL' && effectiveMode !== 'INTESTATE_DEFAULT';
    const heirs: EstateHeirCandidateInfo[] = legalHeirs.map((h) => {
      const pct = shareByNpcId.get(h.npc.id) || 0;
      const estCash =
        totalHeirWeight > 0 ? Math.floor((estimatedNetCashForHeirs * pct) / totalHeirWeight) : 0;
      const assignedAssetNames = usedWill
        ? activeAssets
            .filter((a) => plan.specificAssetBequests?.[a.id] === h.npc.id)
            .map((a) => a.name)
        : [];
      const assignedBusinessNames = usedWill
        ? activeBusinesses
            .filter((b) => plan.specificBusinessBequests?.[b.id] === h.npc.id)
            .map((b) => b.name)
        : [];
      return {
        npcId: h.npc.id,
        name: h.npc.name,
        ageYears: TimeEngine.getAgeYears(h.npc.ageMonths),
        relationLabelThai: h.relationLabelThai,
        priorityGroup: h.priorityGroup,
        isLiving: h.npc.alive,
        estimatedCashSharePct: pct,
        estimatedCashAmount: estCash,
        assignedAssetNames,
        assignedBusinessNames,
      };
    });

    const disputeRiskEval = this.evaluateDisputeRisk(
      state,
      plan,
      legalHeirs,
      heirShares,
      charityPct,
      Math.max(0, grossEstateValue - totalDebt - estimatedEstateTax.taxAmount)
    );

    const npcById = new Map<string, NPCEntity>((state.npcs || []).map((n) => [n.id, n]));
    const ledOrganizationsPreview = Object.values(state.organizations || {})
      .filter((o) => o.leaderActorId === 'player' && o.lifecycleStatus !== 'DISSOLVED')
      .map((org) => {
        const nomId = plan.orgSuccessionNominations?.[org.organizationId] || null;
        const nomNpc = nomId ? npcById.get(nomId) : undefined;
        return {
          organizationId: org.organizationId,
          organizationName: org.name,
          governanceModel: org.governanceModel,
          canNominateHereditary:
            org.governanceModel === 'HEREDITARY' || org.governanceModel === 'SHAREHOLDER_LED',
          governanceNoteThai:
            GOVERNANCE_SUCCESSION_LABELS_THAI[org.governanceModel] || org.governanceModel,
          nominatedHeirId: nomNpc && nomNpc.alive ? nomNpc.id : null,
          nominatedHeirName: nomNpc && nomNpc.alive ? nomNpc.name : null,
        };
      });

    return {
      willStatus: plan.willStatus || 'INTESTATE',
      willMode: effectiveMode,
      willModeLabelThai: WILL_MODE_LABELS_THAI[effectiveMode],
      grossLiquidCash,
      grossAssetValue,
      grossBusinessValue,
      grossEstateValue,
      totalDebt,
      estimatedLiquidationNeeded,
      estimatedEstateTax,
      estimatedCharityDonation,
      estimatedNetCashForHeirs,
      totalMonthlyAssetMaintenance: activeAssets.reduce(
        (s, a) => s + Math.max(0, a.monthlyMaintenance || 0),
        0
      ),
      disputeRisk: {
        severity: disputeRiskEval.severity,
        reasonThai: disputeRiskEval.reasonThai,
        atRiskHeirNames: disputeRiskEval.challengers.map((c) => c.npc.name),
      },
      heirs,
      ledOrganizationsPreview,
    };
  }
}
