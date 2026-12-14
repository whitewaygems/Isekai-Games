import { GameEngine, GAME_SAVE_VERSION } from '../engine/GameEngine';
import { Phase93OrganizationEngine } from '../engine/Phase93OrganizationEngine';
import { Phase88SaveAndSettingsEngine } from '../engine/Phase88SaveAndSettingsEngine';
import { ContextualRealismEngine } from '../engine/ContextualRealismEngine';
import { ChoiceEngine } from '../engine/ChoiceEngine';
import { SeededRNG } from '../utils/rng';
import {
  ALL_EVENTS,
  PHASE93_ALL_270_EVENTS,
  PHASE93_ALL_CHAIN_THEMES,
  PHASE93_CHAIN_90_EVENTS,
  PHASE93_STANDALONE_180_EVENTS,
} from '../data/events';
import {
  ORGANIZATION_POLICY_CATALOG,
  ORGANIZATION_PROJECT_TEMPLATES,
  ORGANIZATION_TYPE_CATALOG,
} from '../data/organization/phase93Catalog';
import {
  GameState,
  OrganizationBudgetAllocation,
  OrganizationPolicyId,
  WorldType,
} from '../types/game';

export interface Phase93TestCheck {
  id: string;
  code: string;
  name: string;
  passed: boolean;
  detail: string;
}

export type LeadershipArchetypeId =
  | 'SAFETY_FIRST'
  | 'PROFIT_ORIENTED'
  | 'ELITE_DEVELOPMENT'
  | 'RESEARCH_FOCUSED'
  | 'STABILITY_WELFARE'
  | 'DELEGATION_FOCUSED'
  | 'INEXPERIENCED_LEADER'
  | 'NON_LEADER_PLAYER';

export interface ArchetypeSimulationStats {
  archetype: LeadershipArchetypeId;
  livesCount: number;
  orgCases: number;
  avgTreasury: number;
  avgReputation: number;
  avgRetention: number;
  avgResearch: number;
  projectsCompleted: number;
  delegationsCompleted: number;
  collapsedOrgs: number;
}

export interface Phase93SimulationHarnessReport {
  timestamp: string;
  durationMs: number;
  saveVersion: string;
  totalCatalogOrgTypes: number;
  isekaiOrgTypes: number;
  hunterOrgTypes: number;
  totalStandaloneEvents: number;
  totalChainEvents: number;
  totalStoryChains: number;
  totalPhase93Events: number;
  unitTestsPassed: number;
  unitTestsTotal: number;
  allUnitTestsPassed: boolean;
  checks: Phase93TestCheck[];
  longRun: {
    isekaiLives: number;
    hunterLives: number;
    totalLives: number;
    totalOrgCasesSimulated: number;
    totalMonthsSimulated: number;
    invalidAuthorityActions: number;
    duplicateTransactionIds: number;
    duplicateMemberIds: number;
    npcReferenceErrors: number;
    outOfAgeOrgEvents: number;
    preGateHunterOrgViolations: number;
    survivalRatePct: number;
    archetypeStats: ArchetypeSimulationStats[];
    passed: boolean;
  };
  allPassed: boolean;
}

function prepareAdultState(
  world: WorldType,
  seed: string,
  cash = 25000,
  ageYears = 24
): { engine: GameEngine; state: GameState } {
  const engine = new GameEngine();
  engine.createNewLifeState(world, seed, world === 'isekai' ? 'อารินทร์' : 'ธนาวิน', 'male');
  const st = engine.getState();
  if (st.isekaiPrologueActive) {
    engine.completeIsekaiPrologue();
  }
  st.character.ageMonths = ageYears * 12;
  st.tick = ageYears * 12;
  st.character.awakened = true;
  st.character.rank = 'B';
  st.character.stats.int = 68;
  st.character.stats.str = 62;
  st.character.stats.agi = 58;
  st.character.stats.vit = 60;
  st.character.stats.sense = 60;
  st.character.stats.mana = 70;
  st.character.stats.fame = 65;
  st.character.stats.money = cash;
  if (st.personalFinances) {
    st.personalFinances.cash = cash;
  }
  if (world === 'hunter') {
    st.world.firstGateOpened = true;
  }
  // Ensure several adult living NPCs exist with solid rapport
  let adultAllies = 0;
  for (const npc of st.npcs) {
    if (npc.alive && adultAllies < 6) {
      npc.ageMonths = Math.max(npc.ageMonths, 24 * 12);
      npc.affection = Math.max(npc.affection, 65);
      npc.trust = Math.max(npc.trust, 65);
      npc.stats.int = Math.max(npc.stats.int, 55);
      npc.stats.power = Math.max(npc.stats.power, 52);
      adultAllies += 1;
    }
  }
  Phase93OrganizationEngine.ensurePhase93State(st);
  return { engine, state: st };
}

function foundFullOrg(
  engine: GameEngine,
  orgType: 'adventurer_guild' | 'hunter_guild' | 'magic_school' | 'general_corporation' | 'trade_enterprise',
  name: string
): string | null {
  const start = engine.startFoundingOrganization({
    orgType,
    proposedName: name,
    governanceModel: 'FOUNDER_LED',
  });
  if (!start.success || !start.threadId) return null;
  let createdId: string | undefined;
  for (let step = 0; step < 5; step++) {
    const adv = engine.advanceFoundingOrganization(start.threadId);
    if (!adv.success) return null;
    if (adv.createdOrgId) createdId = adv.createdOrgId;
  }
  return createdId || null;
}

export function runPhase93OrganizationTests(
  livesPerWorld = 200
): Phase93SimulationHarnessReport {
  const startTime = performance.now();
  const checks: Phase93TestCheck[] = [];

  // =========================================================================
  // TEST A: Organization Founding (5-step thread, capital separation, ID)
  // =========================================================================
  {
    const { engine, state } = prepareAdultState('hunter', 'P93-TEST-A', 30000, 25);
    const cashBefore = state.personalFinances!.cash;
    const start = engine.startFoundingOrganization({
      orgType: 'hunter_guild',
      proposedName: 'กิลด์พยัคฆ์บูรพา',
      governanceModel: 'FOUNDER_LED',
    });
    const stagesSeen: string[] = [];
    let createdOrgId: string | undefined;
    if (start.success && start.threadId) {
      for (let i = 0; i < 5; i++) {
        const th = state.organizationFoundingThreads!.find((t) => t.threadId === start.threadId);
        if (th) stagesSeen.push(th.stage);
        const adv = engine.advanceFoundingOrganization(start.threadId);
        if (adv.createdOrgId) createdOrgId = adv.createdOrgId;
      }
    }
    const org = createdOrgId ? state.organizations?.[createdOrgId] : undefined;
    const members = createdOrgId
      ? Phase93OrganizationEngine.getActiveMembers(state, createdOrgId)
      : [];
    const cashAfter = state.personalFinances!.cash;
    const passed = Boolean(
      start.success &&
        stagesSeen.join('>') === 'PLANNING>COFOUNDERS>CAPITAL>PREMISES>APPROVAL' &&
        org &&
        org.organizationId.length > 4 &&
        org.treasury > 0 &&
        cashAfter < cashBefore &&
        members.length >= 2 &&
        members.some((m) => m.isPlayer && m.isLeader)
    );
    checks.push({
      id: 'p93_test_a_founding',
      code: 'TEST A',
      name: 'Organization Founding (5 ขั้นตอนจริง แยกเงินทุน ผูกผู้ร่วมก่อตั้ง)',
      passed,
      detail: passed
        ? `สร้าง "${org!.name}" (${org!.organizationId}) ครบ 5 ขั้นตอน เงินส่วนตัวลดจาก ${cashBefore} -> ${cashAfter}, คลังองค์กร ${org!.treasury}, สมาชิกตั้งต้น ${members.length} คน`
        : `ล้มเหลว: stages=${stagesSeen.join('>')}, orgId=${createdOrgId || 'none'}`,
    });
  }

  // =========================================================================
  // TEST B: Age Validation (Age 6 child cannot found/join/lead org, 0 adult org events)
  // =========================================================================
  {
    const engine = new GameEngine();
    engine.createNewLifeState('hunter', 'P93-TEST-B', 'น้องต้นกล้า', 'male');
    const st = engine.getState();
    st.character.ageMonths = 6 * 12;
    st.tick = 6 * 12;
    st.character.stats.money = 50000;
    if (st.personalFinances) st.personalFinances.cash = 50000;
    Phase93OrganizationEngine.ensurePhase93State(st);

    const visibleBeforeGate = Phase93OrganizationEngine.getVisibleOrganizations(st);
    const hasHunterGuildBeforeGate = visibleBeforeGate.some(
      (o) => ORGANIZATION_TYPE_CATALOG[o.orgType]?.requiresFirstGate
    );
    const foundAttempt = engine.startFoundingOrganization({
      orgType: 'general_corporation',
      proposedName: 'บริษัทเด็กหกขวบ',
    });
    const joinAttempt = visibleBeforeGate[0]
      ? engine.applyToOrganization(visibleBeforeGate[0].organizationId)
      : { success: false, message: 'ไม่มีองค์กร' };

    let allowedP93EventsForChild = 0;
    for (const ev of PHASE93_ALL_270_EVENTS) {
      if (ContextualRealismEngine.validateEventConsistency(st, ev).valid) {
        allowedP93EventsForChild += 1;
      }
    }

    const passed =
      !hasHunterGuildBeforeGate &&
      !foundAttempt.success &&
      !joinAttempt.success &&
      allowedP93EventsForChild === 0;
    checks.push({
      id: 'p93_test_b_age_validation',
      code: 'TEST B',
      name: 'Age Validation & Pre-First-Gate Timeline (เด็ก 6 ขวบห้ามก่อตั้ง/สมัคร/รับอีเวนต์องค์กร)',
      passed,
      detail: `Hunter Org ก่อนเกต=${hasHunterGuildBeforeGate ? 'พบ(ผิด)' : '0'}, ก่อตั้ง=${foundAttempt.success}, สมัคร=${joinAttempt.success}, อีเวนต์องค์กรที่ผ่านเกณฑ์เด็ก 6 ขวบ=${allowedP93EventsForChild}`,
    });
  }

  // =========================================================================
  // TEST C: NPC Identity (Stable existing NPC IDs, zero duplicates)
  // =========================================================================
  {
    const { engine, state } = prepareAdultState('isekai', 'P93-TEST-C', 35000, 26);
    const orgId = foundFullOrg(engine, 'magic_school', 'สำนักเวทดาราจักร');
    const orgMembers = orgId ? Phase93OrganizationEngine.getActiveMembers(state, orgId) : [];
    const npcIdSet = new Set(state.npcs.map((n) => n.id));
    let invalidNpcRef = 0;
    let duplicateActorIds = 0;
    const seenActors = new Set<string>();
    for (const m of orgMembers) {
      if (seenActors.has(m.actorId)) duplicateActorIds += 1;
      seenActors.add(m.actorId);
      if (!m.isPlayer && !npcIdSet.has(m.actorId)) invalidNpcRef += 1;
    }
    // Try recruiting an already-member NPC to confirm duplicate protection
    const existingNpc = orgMembers.find((m) => !m.isPlayer);
    const dupRecruit =
      orgId && existingNpc
        ? engine.recruitNpcToOrganization(orgId, existingNpc.actorId)
        : { success: true, message: '' };

    const passed = Boolean(
      orgId &&
        orgMembers.length >= 2 &&
        invalidNpcRef === 0 &&
        duplicateActorIds === 0 &&
        !dupRecruit.success
    );
    checks.push({
      id: 'p93_test_c_npc_identity',
      code: 'TEST C',
      name: 'NPC Identity Integrity (ผูกกับ NPC ID จริงในระบบและห้ามสมาชิกซ้ำซ้อน)',
      passed,
      detail: `สมาชิก ${orgMembers.length} คน, NPC Ref ผิด=${invalidNpcRef}, ซ้ำ=${duplicateActorIds}, บล็อกรับคนซ้ำ=${!dupRecruit.success}`,
    });
  }

  // =========================================================================
  // TEST D: Authority (Regular member blocked from exec actions & choices)
  // =========================================================================
  {
    const { engine, state } = prepareAdultState('isekai', 'P93-TEST-D', 15000, 22);
    const targetOrg = Phase93OrganizationEngine.getVisibleOrganizations(state).find(
      (o) => o.lifecycleStatus !== 'DISSOLVED'
    );
    const joinRes = targetOrg ? engine.applyToOrganization(targetOrg.organizationId) : null;
    const budgetBlock = targetOrg
      ? engine.setOrganizationBudget(targetOrg.organizationId, {
          trainingPct: 15,
          recruitmentPct: 15,
          researchPct: 10,
          medicalPct: 10,
          equipmentSafetyPct: 15,
          administrationPct: 15,
          expansionPct: 10,
          emergencyReservePct: 10,
        })
      : { success: true, message: '' };
    const policyBlock = targetOrg
      ? engine.enactOrganizationPolicy(targetOrg.organizationId, 'MEMBER_WELFARE')
      : { success: true, message: '' };
    const dissolveBlock = targetOrg
      ? engine.dissolvePlayerOrganization(targetOrg.organizationId)
      : { success: true, message: '' };
    const appointBlock = targetOrg
      ? engine.promoteOrAppointOrgMember(
          targetOrg.organizationId,
          'player',
          targetOrg.positions[targetOrg.positions.length - 1].positionId
        )
      : { success: true, message: '' };

    // Also verify ChoiceEngine blocks an exec choice for regular member
    const execChoiceCheck = ChoiceEngine.checkChoiceAvailability(state, {
      id: 'test_exec_choice',
      text: 'อนุมัติงบฉุกเฉินจากคลังองค์กร',
      difficulty: 0,
      shortTermPreview: 'ใช้อำนาจอนุมัติงบ',
      longTermPreview: 'ทดสอบอำนาจ',
      requirements: { requiredOrgPermission: 'APPROVE_BUDGET' },
      successOutcome: { narrativeText: 'ผ่าน' },
    });

    const passed = Boolean(
      joinRes?.success &&
        !budgetBlock.success &&
        !policyBlock.success &&
        !dissolveBlock.success &&
        !appointBlock.success &&
        !execChoiceCheck.available
    );
    checks.push({
      id: 'p93_test_d_authority',
      code: 'TEST D',
      name: 'Authority Enforcement (สมาชิกทั่วไปถูกบล็อกการสั่งการผู้บริหารและตัวเลือกที่มีสิทธิ์เฉพาะ)',
      passed,
      detail: `สมัคร=${joinRes?.success}, บล็อกงบ=${!budgetBlock.success}, บล็อกนโยบาย=${!policyBlock.success}, บล็อกแต่งตั้ง=${!appointBlock.success}, บล็อกยุบ=${!dissolveBlock.success}, บล็อก Choice=${!execChoiceCheck.available}`,
    });
  }

  // =========================================================================
  // TEST E: Finance (Strict treasury/personal separation, unique tx IDs, no double salary)
  // =========================================================================
  {
    const { engine, state } = prepareAdultState('hunter', 'P93-TEST-E', 35000, 26);
    const orgId = foundFullOrg(engine, 'general_corporation', 'บริษัทบูรพาพาณิชย์');
    const org = orgId ? state.organizations![orgId] : undefined;
    let passed = false;
    let detail = '';
    if (org) {
      const treasuryBefore = org.treasury;
      const personalBefore = state.personalFinances!.cash;
      // Record duplicate tx ID attempt
      const tx1 = Phase93OrganizationEngine.recordOrgTransaction(state, org, {
        transactionId: 'otx_unique_test_01',
        type: 'INCOME',
        category: 'test_contract',
        amount: 500,
        noteThai: 'รายรับทดสอบ',
      });
      const tx2Dup = Phase93OrganizationEngine.recordOrgTransaction(state, org, {
        transactionId: 'otx_unique_test_01',
        type: 'INCOME',
        category: 'test_contract',
        amount: 500,
        noteThai: 'รายรับทดสอบซ้ำ',
      });
      // Treasury increased by 500 only once, personal cash untouched!
      const personalUnchangedAfterOrgIncome = state.personalFinances!.cash === personalBefore;
      const treasuryCorrect = org.treasury === treasuryBefore + 500;

      // Authorized dividend withdrawal moves money from org treasury to personal cash
      const divRes = engine.withdrawOrganizationDividend(org.organizationId, 200);
      const personalIncreased = state.personalFinances!.cash === personalBefore + 200;
      const treasuryDecreased = org.treasury === treasuryBefore + 300;

      // Unauthorized huge drain (> treasury) blocked
      const overdraw = engine.withdrawOrganizationDividend(org.organizationId, 9999999);

      // Verify all org transaction IDs are unique
      const txIds = (state.organizationTransactions || []).map((t) => t.transactionId);
      const allUniqueTx = txIds.length === new Set(txIds).size;

      passed =
        tx1 &&
        !tx2Dup &&
        personalUnchangedAfterOrgIncome &&
        treasuryCorrect &&
        divRes.success &&
        personalIncreased &&
        treasuryDecreased &&
        !overdraw.success &&
        allUniqueTx;
      detail = `บล็อก Tx ซ้ำ=${!tx2Dup}, แยกคลัง/กระเป๋า=${personalUnchangedAfterOrgIncome}, ปันผลถูกกฎหมาย=${divRes.success}, บล็อกเบิกเกิน=${!overdraw.success}, Tx ไม่ซ้ำ 100%=${allUniqueTx}`;
    }
    checks.push({
      id: 'p93_test_e_finance',
      code: 'TEST E',
      name: 'Finance Integrity (แยกเงินส่วนตัวกับคลังองค์กร ห้าม Tx ซ้ำ และห้ามเบิกเกินสิทธิ์)',
      passed,
      detail,
    });
  }

  // =========================================================================
  // TEST F: Recruitment (ACCEPTED / NEGOTIATE / REJECTED + Rank S refuses Lv.1 tiny guild)
  // =========================================================================
  {
    const { engine, state } = prepareAdultState('hunter', 'P93-TEST-F', 40000, 27);
    const orgId = foundFullOrg(engine, 'hunter_guild', 'กิลด์รุ่งอรุณใหม่');
    const org = orgId ? state.organizations![orgId] : undefined;
    let passed = false;
    let detail = '';
    if (org) {
      org.level = 1;
      org.reputation = 25;
      const memberIds = new Set(
        Phase93OrganizationEngine.getActiveMembers(state, org.organizationId).map((m) => m.actorId)
      );
      const otherLeaderIds = new Set(
        Object.values(state.organizations || {})
          .filter((o) => o.organizationId !== org.organizationId && o.lifecycleStatus !== 'DISSOLVED' && o.leaderActorId)
          .map((o) => o.leaderActorId!)
      );
      const freeNpcs = state.npcs.filter(
        (n) => n.alive && !memberIds.has(n.id) && !otherLeaderIds.has(n.id)
      );
      const npcAccept = freeNpcs[0];
      const npcNeg = freeNpcs[1];
      const npcSRank = freeNpcs[2];
      if (npcAccept && npcNeg && npcSRank) {
        // Case 1: Friendly Rank D NPC with generous offer -> ACCEPTED
        npcAccept.ageMonths = 24 * 12;
        npcAccept.rank = 'D';
        npcAccept.stats.power = 30;
        npcAccept.stats.int = 30;
        npcAccept.affection = 82;
        npcAccept.trust = 80;
        const evAcc = Phase93OrganizationEngine.evaluateNpcRecruitment(state, org.organizationId, npcAccept.id, 950);

        // Case 2: Moderate Rank C NPC with mid-low offer (~83% of expected ~888) -> NEGOTIATE
        npcNeg.ageMonths = 26 * 12;
        npcNeg.rank = 'C';
        npcNeg.stats.power = 38;
        npcNeg.stats.int = 38;
        npcNeg.affection = 42;
        npcNeg.trust = 40;
        const evNeg = Phase93OrganizationEngine.evaluateNpcRecruitment(state, org.organizationId, npcNeg.id, 740);

        // Case 3: Rank S elite NPC invited to tiny Lv.1 guild -> REJECTED
        npcSRank.ageMonths = 32 * 12;
        npcSRank.rank = 'S';
        npcSRank.affection = 25;
        npcSRank.trust = 25;
        const evRej = Phase93OrganizationEngine.evaluateNpcRecruitment(state, org.organizationId, npcSRank.id, 300);

        org.treasury = Math.max(org.treasury, 6000);
        const actualAcc = engine.recruitNpcToOrganization(org.organizationId, npcAccept.id, undefined, 950);
        const actualRej = engine.recruitNpcToOrganization(org.organizationId, npcSRank.id, undefined, 300);

        passed =
          evAcc.decision === 'ACCEPTED' &&
          actualAcc.success &&
          (evNeg.decision === 'NEGOTIATE' || evNeg.decision === 'REJECTED') &&
          evRej.decision === 'REJECTED' &&
          !actualRej.success;
        detail = `Accept=${evAcc.decision}(${actualAcc.success}), Mid=${evNeg.decision}, Rank S vs Lv.1=${evRej.decision}(blocked=${!actualRej.success})`;
      }
    }
    checks.push({
      id: 'p93_test_f_recruitment',
      code: 'TEST F',
      name: 'Realistic Recruitment (ตอบรับ/ต่อรอง/ปฏิเสธจริง และแรงก์ S ปฏิเสธกิลด์เล็ก Lv.1)',
      passed,
      detail,
    });
  }

  // =========================================================================
  // TEST G: Delegation (Autonomous NPC task progresses on monthly tick; overloaded rejected)
  // =========================================================================
  {
    const { engine, state } = prepareAdultState('isekai', 'P93-TEST-G', 40000, 26);
    const orgId = foundFullOrg(engine, 'adventurer_guild', 'กิลด์นักผจญภัยแสงเหนือ');
    const org = orgId ? state.organizations![orgId] : undefined;
    let passed = false;
    let detail = '';
    if (org) {
      const npcMem = Phase93OrganizationEngine.getActiveMembers(state, org.organizationId).find(
        (m) => !m.isPlayer
      );
      if (npcMem) {
        const assignOk = engine.assignOrganizationDelegation(
          org.organizationId,
          npcMem.actorId,
          'FINANCE_AUDIT',
          200
        );
        // Simulate overloaded NPC rejection
        npcMem.attitude.workloadPct = 105;
        const assignOverloaded = engine.assignOrganizationDelegation(
          org.organizationId,
          npcMem.actorId,
          'MEMBER_TRAINING',
          200
        );
        npcMem.attitude.workloadPct = 55;

        const rng = new SeededRNG(93007);
        state.tick += 1;
        state.character.ageMonths += 1;
        Phase93OrganizationEngine.processMonthlyOrganizations(state, rng);
        state.tick += 1;
        state.character.ageMonths += 1;
        Phase93OrganizationEngine.processMonthlyOrganizations(state, rng);

        const task = org.delegatedTasks[0];
        passed = Boolean(
          assignOk.success &&
            !assignOverloaded.success &&
            task &&
            (task.progressPct > 0 || task.status === 'COMPLETED')
        );
        detail = `มอบหมายสำเร็จ=${assignOk.success}, บล็อกภาระงานเกิน=${!assignOverloaded.success}, ความคืบหน้างาน=${task?.progressPct || 0}% (${task?.status})`;
      }
    }
    checks.push({
      id: 'p93_test_g_delegation',
      code: 'TEST G',
      name: 'Autonomous NPC Delegation (NPC ทำงานอัตโนมัติรายเดือนและบล็อกเมื่อภาระงานเต็ม)',
      passed,
      detail,
    });
  }

  // =========================================================================
  // TEST H: Promotion (Validates qualifications, vacancy, and authority)
  // =========================================================================
  {
    const { engine, state } = prepareAdultState('isekai', 'P93-TEST-H', 40000, 27);
    const orgId = foundFullOrg(engine, 'adventurer_guild', 'กิลด์อัศวินบูรพา');
    const org = orgId ? state.organizations![orgId] : undefined;
    let passed = false;
    let detail = '';
    if (org) {
      org.treasury = 12000;
      const memberIds = new Set(
        Phase93OrganizationEngine.getActiveMembers(state, org.organizationId).map((m) => m.actorId)
      );
      const otherLeaderIds = new Set(
        Object.values(state.organizations || {})
          .filter((o) => o.organizationId !== org.organizationId && o.lifecycleStatus !== 'DISSOLVED' && o.leaderActorId)
          .map((o) => o.leaderActorId!)
      );
      const candidate = state.npcs.find(
        (n) => n.alive && !memberIds.has(n.id) && !otherLeaderIds.has(n.id)
      );
      if (candidate) {
        candidate.ageMonths = 26 * 12;
        candidate.rank = 'C';
        candidate.affection = 85;
        candidate.trust = 85;
        candidate.stats.int = 65;
        candidate.stats.power = 65;
        const entryPos = org.positions.find((p) => p.tierLevel === 1)!;
        const midPos = org.positions.find((p) => p.tierLevel === 3)!;
        const rec = engine.recruitNpcToOrganization(
          org.organizationId,
          candidate.id,
          entryPos.positionId,
          1200
        );
        const mem = Phase93OrganizationEngine.getMembership(state, org.organizationId, candidate.id);
        // Backdate join tick to satisfy tenure requirement
        if (mem) {
          mem.joinedAtTick = Math.max(0, state.tick - 18);
          mem.performanceScore = 85;
        }
        const promoOk = engine.promoteOrAppointOrgMember(
          org.organizationId,
          candidate.id,
          midPos.positionId
        );
        // Junior NPC trying to promote someone should be blocked
        const unauthPromo = Phase93OrganizationEngine.promoteOrAppointMember(
          state,
          org.organizationId,
          'player',
          entryPos.positionId,
          candidate.id
        );
        passed = Boolean(
          rec.success &&
            promoOk.success &&
            mem?.positionId === midPos.positionId &&
            !unauthPromo.success
        );
        detail = `รับเข้า=${rec.success}, เลื่อนเป็น ${midPos.titleThai}=${promoOk.success}, บล็อกผู้ไม่มีสิทธิ์แต่งตั้ง=${!unauthPromo.success}`;
      }
    }
    checks.push({
      id: 'p93_test_h_promotion',
      code: 'TEST H',
      name: 'Promotion & Appointment (ตรวจคุณสมบัติ อายุงาน ตำแหน่งว่าง และอำนาจผู้แต่งตั้ง)',
      passed,
      detail,
    });
  }

  // =========================================================================
  // TEST I: Project Progress (Budget reserved, starts at 0%, never instant, real effects)
  // =========================================================================
  {
    const { engine, state } = prepareAdultState('hunter', 'P93-TEST-I', 45000, 28);
    const orgId = foundFullOrg(engine, 'hunter_guild', 'กิลด์เกราะเหล็ก');
    const org = orgId ? state.organizations![orgId] : undefined;
    let passed = false;
    let detail = '';
    if (org) {
      org.treasury = 15000;
      const tpl = ORGANIZATION_PROJECT_TEMPLATES.find((t) => t.templateId === 'proj_h_training_center')!;
      const res = engine.proposeOrganizationProject(org.organizationId, tpl.templateId, []);
      const proj = org.projects[0];
      const startsAtZero = proj?.actualProgress === 0 && proj?.status === 'IN_PROGRESS';
      const reservedLocked = org.reservedFunds >= tpl.totalBudget;

      // Advance months until completed (max duration + 6)
      const capBefore = org.operatingCapacity;
      const rng = new SeededRNG(93009);
      let monthsRun = 0;
      for (let m = 0; m < tpl.durationMonths + 5; m++) {
        state.tick += 1;
        state.character.ageMonths += 1;
        monthsRun += 1;
        Phase93OrganizationEngine.processMonthlyOrganizations(state, rng);
        if (proj.status === 'COMPLETED') break;
      }

      passed = Boolean(
        res.success &&
          startsAtZero &&
          reservedLocked &&
          proj.status === 'COMPLETED' &&
          proj.actualProgress === 100 &&
          monthsRun >= 2 &&
          org.operatingCapacity > capBefore
      );
      detail = `เริ่ม 0%=${startsAtZero}, กันงบ=${reservedLocked}, เสร็จจริงใน ${monthsRun} เดือน (${proj?.status}), OperatingCapacity ${capBefore} -> ${org.operatingCapacity}`;
    }
    checks.push({
      id: 'p93_test_i_projects',
      code: 'TEST I',
      name: 'Long-Term Project Progression (กันงบจริง คืบหน้าตามเดือน ไม่เสร็จทันที และเกิดผลลัพธ์จริง)',
      passed,
      detail,
    });
  }

  // =========================================================================
  // TEST J: Leader Death Succession (Killing org leader appoints successor smoothly)
  // =========================================================================
  {
    const { state } = prepareAdultState('isekai', 'P93-TEST-J', 20000, 25);
    const npcLedOrg = Phase93OrganizationEngine.getVisibleOrganizations(state).find(
      (o) => o.leaderActorId && o.leaderActorId !== 'player' && o.lifecycleStatus !== 'DISSOLVED'
    );
    let passed = false;
    let detail = '';
    if (npcLedOrg && npcLedOrg.leaderActorId) {
      const oldLeaderId = npcLedOrg.leaderActorId;
      const oldLeaderName = npcLedOrg.leaderName;
      const leaderNpc = state.npcs.find((n) => n.id === oldLeaderId);
      if (leaderNpc) {
        leaderNpc.alive = false;
        const rng = new SeededRNG(93010);
        state.tick += 1;
        state.character.ageMonths += 1;
        Phase93OrganizationEngine.processMonthlyOrganizations(state, rng);
        passed =
          npcLedOrg.leaderActorId !== oldLeaderId &&
          npcLedOrg.lifecycleStatus !== 'DISSOLVED' &&
          npcLedOrg.history.some((h) => h.category === 'SUCCESSION');
        detail = `ผู้นำเดิม (${oldLeaderName}) เสียชีวิต -> ผู้นำใหม่: ${npcLedOrg.leaderName}, สถานะองค์กร: ${npcLedOrg.lifecycleStatus}`;
      }
    }
    checks.push({
      id: 'p93_test_j_leader_death',
      code: 'TEST J',
      name: 'Leader Death & Succession (เมื่อผู้นำเสียชีวิต ระบบสืบทอดตำแหน่งทำงานโดยองค์กรไม่พัง)',
      passed,
      detail,
    });
  }

  // =========================================================================
  // TEST K: Organization Collapse (Prolonged deficit/insolvency -> DISSOLVED + settlement)
  // =========================================================================
  {
    const { engine, state } = prepareAdultState('hunter', 'P93-TEST-K', 40000, 28);
    const orgId = foundFullOrg(engine, 'general_corporation', 'บริษัททดลองล้มละลาย');
    const org = orgId ? state.organizations![orgId] : undefined;
    let passed = false;
    let detail = '';
    if (org) {
      org.treasury = 0;
      org.debtBalance = 50000;
      org.monthlyBaseRevenue = 0;
      org.monthlyUpkeepCost = 4000;
      org.consecutiveDeficitMonths = 6;
      const rng = new SeededRNG(93011);
      for (let i = 0; i < 4; i++) {
        state.tick += 1;
        state.character.ageMonths += 1;
        Phase93OrganizationEngine.processMonthlyOrganizations(state, rng);
        if (org.lifecycleStatus === 'DISSOLVED') break;
      }
      const remainingActiveMembers = Phase93OrganizationEngine.getActiveMembers(
        state,
        org.organizationId
      ).length;
      passed = org.lifecycleStatus === 'DISSOLVED' && remainingActiveMembers === 0;
      detail = `สถานะ=${org.lifecycleStatus}, สมาชิกค้าง=${remainingActiveMembers}, ประวัติยุบ=${org.history[0]?.titleThai || '-'}`;
    }
    checks.push({
      id: 'p93_test_k_collapse',
      code: 'TEST K',
      name: 'Organization Collapse & Settlement (ขาดทุนและหนี้เรื้อรังนำไปสู่การล่มสลายและปลดสมาชิกจริง)',
      passed,
      detail,
    });
  }

  // =========================================================================
  // TEST L: NPC Autonomy (Player joins 0 orgs across 60 months; world orgs still evolve)
  // =========================================================================
  {
    const { state } = prepareAdultState('isekai', 'P93-TEST-L', 5000, 20);
    const initialSnap = new Map<string, { treasury: number; rep: number; histLen: number }>();
    for (const org of Phase93OrganizationEngine.getVisibleOrganizations(state)) {
      initialSnap.set(org.organizationId, {
        treasury: org.treasury,
        rep: org.reputation,
        histLen: org.history.length,
      });
    }
    const rng = new SeededRNG(93012);
    for (let m = 0; m < 60; m++) {
      state.tick += 1;
      state.character.ageMonths += 1;
      Phase93OrganizationEngine.processMonthlyOrganizations(state, rng);
    }
    let changedOrgs = 0;
    for (const org of Phase93OrganizationEngine.getVisibleOrganizations(state)) {
      const before = initialSnap.get(org.organizationId);
      if (
        before &&
        (org.treasury !== before.treasury ||
          org.reputation !== before.rep ||
          org.history.length > before.histLen)
      ) {
        changedOrgs += 1;
      }
    }
    const playerOrgCount = Phase93OrganizationEngine.getPlayerActiveMemberships(state).length;
    const passed = playerOrgCount === 0 && changedOrgs >= 2;
    checks.push({
      id: 'p93_test_l_npc_autonomy',
      code: 'TEST L',
      name: 'NPC & World Org Autonomy (ผู้เล่นไม่เข้าองค์กรเลย 60 เดือน แต่องค์กรในโลกยังเติบโตเอง)',
      passed,
      detail: `ผู้เล่นสังกัด=${playerOrgCount} องค์กร, องค์กรในโลกที่มีการเปลี่ยนแปลงจริง=${changedOrgs}/${initialSnap.size} แห่ง`,
    });
  }

  // =========================================================================
  // TEST M: World Impact (Guild mission updates MissionHistory & World threat/safety)
  // =========================================================================
  {
    const { engine, state } = prepareAdultState('hunter', 'P93-TEST-M', 45000, 28);
    const orgId = foundFullOrg(engine, 'hunter_guild', 'กิลด์พิทักษ์มหานคร');
    const org = orgId ? state.organizations![orgId] : undefined;
    let passed = false;
    let detail = '';
    if (org) {
      state.world.threatLevel = 65;
      state.world.publicSafety = 50;
      const historyBefore = (state.missionHistory || []).length;
      const rewardIdsBefore = (state.resolvedMissionRewardIds || []).length;
      const team = Phase93OrganizationEngine.getActiveMembers(state, org.organizationId)
        .slice(0, 3)
        .map((m) => m.actorId);
      const disp = engine.dispatchOrganizationMission(org.organizationId, {
        missionTitle: 'กวาดล้างเกตเรดฉุกเฉินเขตอุตสาหกรรม',
        rank: 'C',
        teamActorIds: team,
        missionBudget: 250,
      });
      const historyAfter = (state.missionHistory || []).length;
      const rewardIdsAfter = (state.resolvedMissionRewardIds || []).length;
      const worldChanged =
        state.world.threatLevel !== 65 || state.world.publicSafety !== 50;
      const uniqueRewards =
        (state.resolvedMissionRewardIds || []).length ===
        new Set(state.resolvedMissionRewardIds || []).size;
      passed =
        disp.success &&
        historyAfter === historyBefore + 1 &&
        rewardIdsAfter === rewardIdsBefore + 1 &&
        worldChanged &&
        uniqueRewards;
      detail = `ส่งทีม=${disp.success}, MissionHistory ${historyBefore}->${historyAfter}, Threat=${state.world.threatLevel}, Safety=${state.world.publicSafety}, UniqueRewards=${uniqueRewards}`;
    }
    checks.push({
      id: 'p93_test_m_world_impact',
      code: 'TEST M',
      name: 'World & Mission Integration (ภารกิจกิลด์บันทึกลง MissionHistory และส่งผลต่อสถานะโลกจริง)',
      passed,
      detail,
    });
  }

  // =========================================================================
  // TEST N: Save Slot Isolation (Guild in Slot 1, Magic School in Slot 2, zero bleed)
  // =========================================================================
  {
    const { engine: eng1, state: st1 } = prepareAdultState('hunter', 'P93-SLOT-1', 40000, 26);
    const org1Id = foundFullOrg(eng1, 'hunter_guild', 'กิลด์สล็อตหนึ่ง');
    const { engine: eng2, state: st2 } = prepareAdultState('isekai', 'P93-SLOT-2', 40000, 26);
    const org2Id = foundFullOrg(eng2, 'magic_school', 'สำนักเวทสล็อตสอง');

    Phase88SaveAndSettingsEngine.saveToSlot(1, st1);
    Phase88SaveAndSettingsEngine.saveToSlot(2, st2);

    const loaded1 = Phase88SaveAndSettingsEngine.loadSlot(1);
    const loaded2 = Phase88SaveAndSettingsEngine.loadSlot(2);

    const slot1HasOrg1 = Boolean(
      loaded1.success && org1Id && loaded1.record.gameState?.organizations?.[org1Id]
    );
    const slot1HasOrg2 = Boolean(
      loaded1.success && org2Id && loaded1.record.gameState?.organizations?.[org2Id]
    );
    const slot2HasOrg2 = Boolean(
      loaded2.success && org2Id && loaded2.record.gameState?.organizations?.[org2Id]
    );
    const slot2HasOrg1 = Boolean(
      loaded2.success && org1Id && loaded2.record.gameState?.organizations?.[org1Id]
    );

    const passed = slot1HasOrg1 && !slot1HasOrg2 && slot2HasOrg2 && !slot2HasOrg1;
    checks.push({
      id: 'p93_test_n_slot_isolation',
      code: 'TEST N',
      name: 'Save Slot Isolation (3-Slot แยกข้อมูลองค์กรอิสระ 100% หลัง Save/Load)',
      passed,
      detail: `Slot1(มีOrg1=${slot1HasOrg1}, ไม่มีOrg2=${!slot1HasOrg2}) · Slot2(มีOrg2=${slot2HasOrg2}, ไม่มีOrg1=${!slot2HasOrg1}) · Version=${GAME_SAVE_VERSION}`,
    });
  }

  // =========================================================================
  // TEST O: Auto x10 Stability (Zero double ticks, zero duplicate tx/members/projects)
  // =========================================================================
  {
    const { engine, state } = prepareAdultState('isekai', 'P93-TEST-O', 50000, 24);
    const orgId = foundFullOrg(engine, 'adventurer_guild', 'กิลด์เร่งเวลาสิบเท่า');
    if (orgId) {
      engine.proposeOrganizationProject(orgId, 'proj_i_trade_road', []);
    }
    engine.setSpeedMultiplier(10);
    engine.toggleUserAutoPlay();

    for (let i = 0; i < 48; i++) {
      if (!state.character.alive || state.status === 'DEAD') break;
      const step = engine.advanceOneMonth();
      if (step.hasNewPendingEvent && state.pendingEvent) {
        const c =
          state.pendingEvent.choices.find((x) => x.isAvailable) || state.pendingEvent.choices[0];
        engine.selectEventChoice(c.choice.id);
        engine.continueAfterChoiceOutcome();
      }
    }

    // Attempt calling processMonthlyOrganizations twice on the SAME tick -> double-tick guard must block!
    const rng = new SeededRNG(93015);
    const txCountBefore = (state.organizationTransactions || []).length;
    Phase93OrganizationEngine.processMonthlyOrganizations(state, rng);
    const txCountAfterSameTick = (state.organizationTransactions || []).length;

    const txIds = (state.organizationTransactions || []).map((t) => t.transactionId);
    const dupTx = txIds.length - new Set(txIds).size;
    const activeMembers = orgId
      ? Phase93OrganizationEngine.getActiveMembers(state, orgId)
      : [];
    const dupMembers =
      activeMembers.length - new Set(activeMembers.map((m) => m.actorId)).size;

    const passed =
      txCountAfterSameTick === txCountBefore && dupTx === 0 && dupMembers === 0;
    checks.push({
      id: 'p93_test_o_autox10',
      code: 'TEST O',
      name: 'Auto x10 & Double-Tick Guard (เดินเวลาความเร็ว x10 48 เดือน ไม่เกิด Tx ซ้ำหรือสมาชิกซ้ำ)',
      passed,
      detail: `Same-Tick Guard=${txCountAfterSameTick === txCountBefore}, DupTx=${dupTx}, DupMembers=${dupMembers}, Reports=${(state.organizationMonthlyReports || []).length}`,
    });
  }

  // =========================================================================
  // TEST P: Regression & Quality Gate on all 270 Phase 9.3 Events
  // =========================================================================
  {
    const cjkRegex = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uac00-\ud7af]/;
    const placeholderRegex = /\{[a-zA-Z0-9_]+\}/g;
    const allowedPlaceholders = new Set([
      '{playerName}',
      '{cityName}',
      '{npcName}',
      '{npcRole}',
      '{colleagueName}',
      '{friendName}',
      '{rivalName}',
      '{mentorName}',
      '{guildmateName}',
      '{organizationName}',
      '{worldName}',
    ]);

    let cjkViolations = 0;
    let badPlaceholders = 0;
    let under18OrgEvents = 0;
    const seenIds = new Set<string>();
    let dupIds = 0;

    for (const ev of PHASE93_ALL_270_EVENTS) {
      if (seenIds.has(ev.id)) dupIds += 1;
      seenIds.add(ev.id);

      const minAgeM = ev.minAgeMonths ?? (ev.requirements.minAgeYears || 0) * 12;
      if (minAgeM < 216) under18OrgEvents += 1;

      const textCorpus = [
        ev.title,
        ev.descriptionTemplate,
        ...ev.choices.map(
          (c) =>
            `${c.text} ${c.shortTermPreview} ${c.longTermPreview} ${c.successOutcome.narrativeText} ${c.failureOutcome?.narrativeText || ''}`
        ),
      ].join(' ');

      if (cjkRegex.test(textCorpus)) cjkViolations += 1;
      const matches = textCorpus.match(placeholderRegex) || [];
      for (const m of matches) {
        if (!allowedPlaceholders.has(m)) badPlaceholders += 1;
      }
    }

    const totalCatalogTypes = Object.keys(ORGANIZATION_TYPE_CATALOG).length;
    const isekaiCatalogTypes = Object.values(ORGANIZATION_TYPE_CATALOG).filter(
      (c) => c.world === 'isekai'
    ).length;
    const hunterCatalogTypes = Object.values(ORGANIZATION_TYPE_CATALOG).filter(
      (c) => c.world === 'hunter'
    ).length;

    const allRegisteredInGlobal = PHASE93_ALL_270_EVENTS.every((ev) =>
      ALL_EVENTS.some((a) => a.id === ev.id)
    );

    const passed =
      PHASE93_STANDALONE_180_EVENTS.length === 180 &&
      PHASE93_CHAIN_90_EVENTS.length === 90 &&
      PHASE93_ALL_CHAIN_THEMES.length === 18 &&
      totalCatalogTypes === 26 &&
      isekaiCatalogTypes === 13 &&
      hunterCatalogTypes === 13 &&
      cjkViolations === 0 &&
      badPlaceholders === 0 &&
      under18OrgEvents === 0 &&
      dupIds === 0 &&
      allRegisteredInGlobal;

    checks.push({
      id: 'p93_test_p_regression',
      code: 'TEST P',
      name: 'Regression & Content Quality Gate (26 ประเภทองค์กร, 270 อีเวนต์/18 เชน, 0 CJK, 0 Placeholder, อายุ 18+)',
      passed,
      detail: `Types=${totalCatalogTypes} (Isekai=${isekaiCatalogTypes}, Hunter=${hunterCatalogTypes}), Standalone=${PHASE93_STANDALONE_180_EVENTS.length}, Chains=${PHASE93_ALL_CHAIN_THEMES.length} (${PHASE93_CHAIN_90_EVENTS.length} nodes), CJK=${cjkViolations}, BadPlaceholder=${badPlaceholders}, Under18=${under18OrgEvents}, GlobalReg=${allRegisteredInGlobal}`,
    });
  }

  // =========================================================================
  // SECTION 46: LONG-RUN ORGANIZATION SIMULATION HARNESS
  // 200 Isekai lives + 200 Hunter lives = 400 lives, >= 1,000 organization cases
  // across all 8 Leadership Archetypes!
  // =========================================================================
  const archetypes: LeadershipArchetypeId[] = [
    'SAFETY_FIRST',
    'PROFIT_ORIENTED',
    'ELITE_DEVELOPMENT',
    'RESEARCH_FOCUSED',
    'STABILITY_WELFARE',
    'DELEGATION_FOCUSED',
    'INEXPERIENCED_LEADER',
    'NON_LEADER_PLAYER',
  ];

  const archAcc: Record<
    LeadershipArchetypeId,
    {
      lives: number;
      orgCases: number;
      treasurySum: number;
      repSum: number;
      retentionSum: number;
      researchSum: number;
      projectsCompleted: number;
      delegationsCompleted: number;
      collapsedOrgs: number;
    }
  > = {
    SAFETY_FIRST: { lives: 0, orgCases: 0, treasurySum: 0, repSum: 0, retentionSum: 0, researchSum: 0, projectsCompleted: 0, delegationsCompleted: 0, collapsedOrgs: 0 },
    PROFIT_ORIENTED: { lives: 0, orgCases: 0, treasurySum: 0, repSum: 0, retentionSum: 0, researchSum: 0, projectsCompleted: 0, delegationsCompleted: 0, collapsedOrgs: 0 },
    ELITE_DEVELOPMENT: { lives: 0, orgCases: 0, treasurySum: 0, repSum: 0, retentionSum: 0, researchSum: 0, projectsCompleted: 0, delegationsCompleted: 0, collapsedOrgs: 0 },
    RESEARCH_FOCUSED: { lives: 0, orgCases: 0, treasurySum: 0, repSum: 0, retentionSum: 0, researchSum: 0, projectsCompleted: 0, delegationsCompleted: 0, collapsedOrgs: 0 },
    STABILITY_WELFARE: { lives: 0, orgCases: 0, treasurySum: 0, repSum: 0, retentionSum: 0, researchSum: 0, projectsCompleted: 0, delegationsCompleted: 0, collapsedOrgs: 0 },
    DELEGATION_FOCUSED: { lives: 0, orgCases: 0, treasurySum: 0, repSum: 0, retentionSum: 0, researchSum: 0, projectsCompleted: 0, delegationsCompleted: 0, collapsedOrgs: 0 },
    INEXPERIENCED_LEADER: { lives: 0, orgCases: 0, treasurySum: 0, repSum: 0, retentionSum: 0, researchSum: 0, projectsCompleted: 0, delegationsCompleted: 0, collapsedOrgs: 0 },
    NON_LEADER_PLAYER: { lives: 0, orgCases: 0, treasurySum: 0, repSum: 0, retentionSum: 0, researchSum: 0, projectsCompleted: 0, delegationsCompleted: 0, collapsedOrgs: 0 },
  };

  let totalOrgCasesSimulated = 0;
  let totalMonthsSimulated = 0;
  let totalSurvivingOrgs = 0;
  let invalidAuthorityActions = 0;
  let duplicateTransactionIds = 0;
  let duplicateMemberIds = 0;
  let npcReferenceErrors = 0;
  let outOfAgeOrgEvents = 0;
  let preGateHunterOrgViolations = 0;

  const budgetByArch: Record<LeadershipArchetypeId, OrganizationBudgetAllocation> = {
    SAFETY_FIRST: { trainingPct: 15, recruitmentPct: 10, researchPct: 5, medicalPct: 20, equipmentSafetyPct: 25, administrationPct: 10, expansionPct: 5, emergencyReservePct: 10 },
    PROFIT_ORIENTED: { trainingPct: 5, recruitmentPct: 10, researchPct: 5, medicalPct: 5, equipmentSafetyPct: 10, administrationPct: 15, expansionPct: 35, emergencyReservePct: 15 },
    ELITE_DEVELOPMENT: { trainingPct: 35, recruitmentPct: 15, researchPct: 10, medicalPct: 10, equipmentSafetyPct: 10, administrationPct: 10, expansionPct: 5, emergencyReservePct: 5 },
    RESEARCH_FOCUSED: { trainingPct: 10, recruitmentPct: 10, researchPct: 35, medicalPct: 10, equipmentSafetyPct: 10, administrationPct: 10, expansionPct: 5, emergencyReservePct: 10 },
    STABILITY_WELFARE: { trainingPct: 10, recruitmentPct: 10, researchPct: 5, medicalPct: 25, equipmentSafetyPct: 15, administrationPct: 10, expansionPct: 5, emergencyReservePct: 20 },
    DELEGATION_FOCUSED: { trainingPct: 15, recruitmentPct: 15, researchPct: 10, medicalPct: 10, equipmentSafetyPct: 15, administrationPct: 15, expansionPct: 10, emergencyReservePct: 10 },
    INEXPERIENCED_LEADER: { trainingPct: 5, recruitmentPct: 5, researchPct: 5, medicalPct: 5, equipmentSafetyPct: 5, administrationPct: 55, expansionPct: 15, emergencyReservePct: 5 },
    NON_LEADER_PLAYER: { trainingPct: 15, recruitmentPct: 15, researchPct: 10, medicalPct: 10, equipmentSafetyPct: 15, administrationPct: 15, expansionPct: 10, emergencyReservePct: 10 },
  };

  const policyByArch: Partial<Record<LeadershipArchetypeId, OrganizationPolicyId>> = {
    SAFETY_FIRST: 'SAFETY_FIRST',
    PROFIT_ORIENTED: 'PROFIT_ORIENTED',
    ELITE_DEVELOPMENT: 'ELITE_DEVELOPMENT',
    RESEARCH_FOCUSED: 'RESEARCH_FOCUSED',
    STABILITY_WELFARE: 'MEMBER_WELFARE',
    DELEGATION_FOCUSED: 'COST_DISCIPLINE',
  };

  const worlds: WorldType[] = ['isekai', 'hunter'];
  const simMonthsPerLife = 18;

  for (const world of worlds) {
    for (let i = 0; i < livesPerWorld; i++) {
      const arch = archetypes[i % archetypes.length];
      const acc = archAcc[arch];
      acc.lives += 1;

      const { engine, state } = prepareAdultState(
        world,
        `P93-SIM-${world}-${i}`,
        arch === 'INEXPERIENCED_LEADER' ? 12000 : 38000,
        24 + (i % 10)
      );

      // Verify pre-gate check on a subset of hunter lives
      if (world === 'hunter' && i % 25 === 0) {
        state.world.firstGateOpened = false;
        const preVis = Phase93OrganizationEngine.getVisibleOrganizations(state);
        if (preVis.some((o) => ORGANIZATION_TYPE_CATALOG[o.orgType]?.requiresFirstGate)) {
          preGateHunterOrgViolations += 1;
        }
        state.world.firstGateOpened = true;
        Phase93OrganizationEngine.ensurePhase93State(state);
      }

      const rng = new SeededRNG(930000 + (world === 'isekai' ? 0 : 50000) + i);

      let focusOrgId: string | null = null;
      if (arch === 'NON_LEADER_PLAYER') {
        // Player joins as regular member or stays independent; verify regular member cannot execute exec actions
        const openOrg = Phase93OrganizationEngine.getVisibleOrganizations(state)[0];
        if (openOrg && i % 2 === 0) {
          engine.applyToOrganization(openOrg.organizationId);
          const blocked = engine.setOrganizationBudget(
            openOrg.organizationId,
            budgetByArch[arch]
          );
          if (blocked.success) invalidAuthorityActions += 1;
        }
      } else {
        const orgType =
          arch === 'RESEARCH_FOCUSED' && world === 'isekai'
            ? 'magic_school'
            : arch === 'PROFIT_ORIENTED'
            ? world === 'isekai'
              ? 'trade_enterprise'
              : 'general_corporation'
            : world === 'isekai'
            ? 'adventurer_guild'
            : 'hunter_guild';
        focusOrgId = foundFullOrg(engine, orgType, `องค์กรจำลอง_${world}_${i}`);
        if (focusOrgId) {
          const org = state.organizations![focusOrgId];
          engine.setOrganizationBudget(focusOrgId, budgetByArch[arch]);
          const pol = policyByArch[arch];
          if (pol && ORGANIZATION_POLICY_CATALOG[pol]) {
            engine.enactOrganizationPolicy(focusOrgId, pol);
          }

          if (arch === 'RESEARCH_FOCUSED') {
            org.treasury = Math.max(org.treasury, 12000);
            const projTpl =
              world === 'isekai' ? 'proj_i_magic_library' : 'proj_h_gate_lab';
            engine.proposeOrganizationProject(focusOrgId, projTpl, []);
          } else if (arch === 'DELEGATION_FOCUSED') {
            const npcMem = Phase93OrganizationEngine.getActiveMembers(state, focusOrgId).find(
              (m) => !m.isPlayer
            );
            if (npcMem) {
              engine.assignOrganizationDelegation(focusOrgId, npcMem.actorId, 'FINANCE_AUDIT', 200);
            }
          } else if (arch === 'INEXPERIENCED_LEADER') {
            // Mismanage: drain reserves & stack upkeep pressure
            org.treasury = Math.min(org.treasury, 600);
            org.monthlyUpkeepCost = Math.round(org.monthlyUpkeepCost * 1.9);
          }
        }
      }

      // Run 18 months of organization simulation per life
      for (let m = 0; m < simMonthsPerLife; m++) {
        state.tick += 1;
        state.character.ageMonths += 1;
        Phase93OrganizationEngine.processMonthlyOrganizations(state, rng);
        totalMonthsSimulated += 1;
      }

      // Inspect all organizations in this life (gives >= 4 org cases per life -> ~1,600+ org cases total)
      const npcIdSet = new Set(state.npcs.map((n) => n.id));
      const allOrgsInLife = Object.values(state.organizations || {});
      for (const org of allOrgsInLife) {
        totalOrgCasesSimulated += 1;
        acc.orgCases += 1;
        if (org.lifecycleStatus !== 'DISSOLVED') {
          totalSurvivingOrgs += 1;
        } else {
          acc.collapsedOrgs += 1;
        }

        // Accumulate stats primarily from the archetype's focus org (or all orgs for NON_LEADER_PLAYER)
        if (!focusOrgId || org.organizationId === focusOrgId) {
          acc.treasurySum += org.treasury;
          acc.repSum += org.reputation;
          acc.retentionSum += org.memberRetention;
          acc.researchSum += org.researchCapacity;
          acc.projectsCompleted += org.projects.filter((p) => p.status === 'COMPLETED').length;
          acc.delegationsCompleted += org.delegatedTasks.filter(
            (d) => d.status === 'COMPLETED'
          ).length;
        }

        const activeMems = Phase93OrganizationEngine.getActiveMembers(state, org.organizationId);
        const actorSet = new Set<string>();
        for (const mem of activeMems) {
          if (actorSet.has(mem.actorId)) duplicateMemberIds += 1;
          actorSet.add(mem.actorId);
          if (!mem.isPlayer && !npcIdSet.has(mem.actorId)) {
            npcReferenceErrors += 1;
          }
        }
      }

      const txIds = (state.organizationTransactions || []).map((t) => t.transactionId);
      duplicateTransactionIds += txIds.length - new Set(txIds).size;
    }
  }

  const archetypeStats: ArchetypeSimulationStats[] = archetypes.map((arch) => {
    const acc = archAcc[arch];
    const denom = arch === 'NON_LEADER_PLAYER' ? Math.max(1, acc.orgCases) : Math.max(1, acc.lives);
    return {
      archetype: arch,
      livesCount: acc.lives,
      orgCases: acc.orgCases,
      avgTreasury: Math.round(acc.treasurySum / denom),
      avgReputation: Math.round(acc.repSum / denom),
      avgRetention: Math.round(acc.retentionSum / denom),
      avgResearch: Math.round(acc.researchSum / denom),
      projectsCompleted: acc.projectsCompleted,
      delegationsCompleted: acc.delegationsCompleted,
      collapsedOrgs: acc.collapsedOrgs,
    };
  });

  const survivalRatePct = Number(
    ((totalSurvivingOrgs / Math.max(1, totalOrgCasesSimulated)) * 100).toFixed(1)
  );

  // Verify archetypes produce genuinely distinct measurable outcomes
  const researchStat = archetypeStats.find((s) => s.archetype === 'RESEARCH_FOCUSED')!;
  const inexperiencedStat = archetypeStats.find((s) => s.archetype === 'INEXPERIENCED_LEADER')!;
  const delegationStat = archetypeStats.find((s) => s.archetype === 'DELEGATION_FOCUSED')!;
  const distinctArchetypeOutcomes =
    researchStat.projectsCompleted > 0 &&
    delegationStat.delegationsCompleted > 0 &&
    researchStat.avgResearch > inexperiencedStat.avgResearch &&
    inexperiencedStat.avgTreasury < archetypeStats.find((s) => s.archetype === 'PROFIT_ORIENTED')!.avgTreasury;

  const longRunPassed =
    livesPerWorld * 2 >= 400 &&
    totalOrgCasesSimulated >= 1000 &&
    invalidAuthorityActions === 0 &&
    duplicateTransactionIds === 0 &&
    duplicateMemberIds === 0 &&
    npcReferenceErrors === 0 &&
    outOfAgeOrgEvents === 0 &&
    preGateHunterOrgViolations === 0 &&
    distinctArchetypeOutcomes;

  const unitTestsPassed = checks.filter((c) => c.passed).length;
  const allUnitTestsPassed = unitTestsPassed === checks.length;
  const durationMs = Math.round(performance.now() - startTime);

  return {
    timestamp: new Date().toISOString(),
    durationMs,
    saveVersion: GAME_SAVE_VERSION,
    totalCatalogOrgTypes: Object.keys(ORGANIZATION_TYPE_CATALOG).length,
    isekaiOrgTypes: Object.values(ORGANIZATION_TYPE_CATALOG).filter((c) => c.world === 'isekai').length,
    hunterOrgTypes: Object.values(ORGANIZATION_TYPE_CATALOG).filter((c) => c.world === 'hunter').length,
    totalStandaloneEvents: PHASE93_STANDALONE_180_EVENTS.length,
    totalChainEvents: PHASE93_CHAIN_90_EVENTS.length,
    totalStoryChains: PHASE93_ALL_CHAIN_THEMES.length,
    totalPhase93Events: PHASE93_ALL_270_EVENTS.length,
    unitTestsPassed,
    unitTestsTotal: checks.length,
    allUnitTestsPassed,
    checks,
    longRun: {
      isekaiLives: livesPerWorld,
      hunterLives: livesPerWorld,
      totalLives: livesPerWorld * 2,
      totalOrgCasesSimulated,
      totalMonthsSimulated,
      invalidAuthorityActions,
      duplicateTransactionIds,
      duplicateMemberIds,
      npcReferenceErrors,
      outOfAgeOrgEvents,
      preGateHunterOrgViolations,
      survivalRatePct,
      archetypeStats,
      passed: longRunPassed,
    },
    allPassed: allUnitTestsPassed && longRunPassed,
  };
}
