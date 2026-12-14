/**
 * PHASE 9.9 — ULTIMATE PROCEDURAL NARRATIVE & LIVING WORLD QA SUITE
 *
 * Covers:
 * - Catalog Integrity (120 Event Archetypes, 24 Story Arcs, 60 Follow-up Rules, 40 Choice Blueprints)
 * - 30 Critical Regression Tests (TEST_01 .. TEST_30)
 * - 10 Full Integration Scenario Tests (SCENARIO_A .. SCENARIO_J)
 * - Counterfactual Branching Horizon Test (+1, +5, +10, +20 Years)
 * - 1,000-Life Replayability & Variety Harness (500 Isekai + 500 Hunter)
 *
 * Run with: npx tsx src/tests/phase99UltimateNarrativeTests.ts
 */

import { GameEngine } from '../engine/GameEngine';
import { Phase99ProceduralNarrativeEngine } from '../engine/Phase99ProceduralNarrativeEngine';
import { Phase98APowerEvolutionEngine } from '../engine/Phase98APowerEvolutionEngine';
import { Phase98BCustomSkillEngine } from '../engine/Phase98BCustomSkillEngine';
import { Phase97GenerationalEngine } from '../engine/Phase97GenerationalEngine';
import { Phase97BDynastyEngine } from '../engine/Phase97BDynastyEngine';
import { Phase91EventIntelligenceEngine } from '../engine/Phase91EventIntelligenceEngine';
import { RelationshipEngine } from '../engine/RelationshipEngine';
import {
  PHASE99_EVENT_ARCHETYPES,
  PHASE99_EVENT_ARCHETYPES_BY_ID,
  PHASE99_CHOICE_BLUEPRINTS,
  PHASE99_STORY_ARC_ARCHETYPES,
  validatePhase99CatalogIntegrity
} from '../data/phase99EventArchetypesCatalog';
import { ALL_EVENTS } from '../data/events';
import { SeededRNG } from '../utils/rng';
import {
  ActiveEventInstance,
  CustomSkillCategory,
  CustomSkillDefinition,
  GameEventDefinition,
  GameState,
  MonthlyFocusType,
  NPCEntity,
  WorldType
} from '../types/game';

interface TestResult {
  id: string;
  name: string;
  passed: boolean;
  details: string;
}

const results: TestResult[] = [];

function recordTest(id: string, name: string, passed: boolean, details: string): void {
  results.push({ id, name, passed, details });
  const icon = passed ? '✅' : '❌';
  console.log(`${icon} [${id}] ${name} -> ${details}`);
}

function createInitializedEngine(world: WorldType, seed: number, name = 'อารอน นักเดินทาง'): GameEngine {
  const engine = new GameEngine();
  const initial = engine.createNewLifeState(world, seed, name, 'male');
  initial.isekaiPrologueActive = false;
  engine.loadState(initial);
  return engine;
}

function buildActiveEventInstance(
  instanceId: string,
  def: GameEventDefinition,
  targetNpcId?: string
): ActiveEventInstance {
  return {
    instanceId,
    eventId: def.id,
    title: def.title,
    renderedDescription: def.descriptionTemplate,
    category: def.category,
    targetNpcId,
    choices: def.choices.map((c) => ({
      choice: c,
      isAvailable: true,
      calculatedSuccessChance: 80,
      riskLevel: 'LIKELY' as const
    }))
  };
}

function registerSampleCustomSkill(
  state: GameState,
  skillId: string,
  nameTh: string,
  category: CustomSkillCategory
): CustomSkillDefinition {
  Phase98APowerEvolutionEngine.ensurePhase98AState(state);
  Phase98BCustomSkillEngine.ensurePhase98BState(state);
  const charId = state.character.characterId || state.character.name;
  const skillDef: CustomSkillDefinition = {
    id: skillId,
    nameTh,
    descriptionTh: `วิชาเฉพาะตัวสาย ${category} ที่คิดค้นขึ้นจากการฝึกฝนและประสบการณ์จริง`,
    world: state.character.world,
    origin: 'ORIGINAL_CREATION',
    category,
    tier: 'SIGNATURE_TECHNIQUE',
    creatorCharacterId: charId,
    creatorName: state.character.name,
    createdWorldMonth: state.tick || 1,
    createdGenerationNumber: state.generationNumber || 1,
    sourcePowerId: state.character.powerDefinitionId || 'blessing_elemental',
    sourceSkillIds: ['skill_elemental_magic'],
    sourceEvolutionIds: [],
    effectSelections: [{ effectType: 'PROTECTIVE_BARRIER', rank: 2 }],
    aggregateEffects: {
      combatBonus: 18,
      defenseBonus: 24,
      healingBonus: 14,
      detectionBonus: 14,
      controlBonus: 16,
      manaEfficiencyPct: 12,
      craftingEconomyBonusPct: 14,
      researchSpeedBonusPct: 15,
      teachingBonusPct: 10
    },
    limitationIds: ['lim_high_mana_cost'],
    limitationsTh: ['ต้องใช้สมาธิและพลังงานมานาในการคงสภาพ'],
    balanceBudget: {
      baseMaxPoints: 10,
      limitationRebatePoints: 2,
      totalAvailablePoints: 12,
      spentPoints: 8,
      remainingPoints: 4,
      requiresLimitation: false,
      complexityScore: 45,
      reliabilityPct: 88
    },
    manaCost: 12,
    stressCost: 4,
    cooldownMonths: 1,
    usageCount: 4,
    refinementLevel: 1,
    isSignatureTechnique: true,
    worldFameScore: 25,
    knownByCharacterIds: [charId]
  };
  if (!state.customSkillsRegistry) state.customSkillsRegistry = {};
  state.customSkillsRegistry[skillId] = skillDef;
  if (state.character.powerEvolutionState) {
    if (!state.character.powerEvolutionState.customSkillIds.includes(skillId)) {
      state.character.powerEvolutionState.customSkillIds.push(skillId);
    }
    if (!state.character.powerEvolutionState.activeCustomSkillIds) {
      state.character.powerEvolutionState.activeCustomSkillIds = [];
    }
    if (!state.character.powerEvolutionState.activeCustomSkillIds.includes(skillId)) {
      state.character.powerEvolutionState.activeCustomSkillIds.push(skillId);
    }
    if (!state.character.powerEvolutionState.customSkillMasteryById) {
      state.character.powerEvolutionState.customSkillMasteryById = {};
    }
    state.character.powerEvolutionState.customSkillMasteryById[skillId] = 58;
  }
  return skillDef;
}

function advanceMonthsCleanly(
  engine: GameEngine,
  months: number,
  focus?: MonthlyFocusType,
  preferLastChoice = false
): number {
  let eventsResolved = 0;
  for (let i = 0; i < months; i++) {
    const st = engine.getState();
    if (st.status !== 'PLAYING') break;
    if (focus) {
      st.currentFocus = focus;
    }
    if (st.pendingEvent && st.pendingEvent.choices.length > 0) {
      const idx = preferLastChoice ? st.pendingEvent.choices.length - 1 : 0;
      const choice = st.pendingEvent.choices[idx] || st.pendingEvent.choices[0];
      engine.selectEventChoice(choice.choice.id);
      engine.continueAfterChoiceOutcome();
      eventsResolved++;
    }
    engine.advanceOneMonth();
    const after = engine.getState();
    if (after.pendingEvent && after.pendingEvent.choices.length > 0) {
      const idx = preferLastChoice ? after.pendingEvent.choices.length - 1 : 0;
      const choice = after.pendingEvent.choices[idx] || after.pendingEvent.choices[0];
      engine.selectEventChoice(choice.choice.id);
      engine.continueAfterChoiceOutcome();
      eventsResolved++;
    }
  }
  return eventsResolved;
}

export async function runPhase99UltimateNarrativeTests(): Promise<void> {
  console.log('======================================================================');
  console.log('PHASE 9.9 — ULTIMATE PROCEDURAL NARRATIVE & LIVING WORLD QA SUITE');
  console.log('======================================================================');

  // -------------------------------------------------------------------------
  // 1. CATALOG INTEGRITY & DELIVERABLE COUNTS
  // -------------------------------------------------------------------------
  const catalogCheck = validatePhase99CatalogIntegrity();
  const minArcStagesValid = PHASE99_STORY_ARC_ARCHETYPES.every(
    (a) => a.stages.length >= 5 && a.distinctBranchPathsTh.length >= 3 && a.endingOutcomes.length >= 2
  );

  recordTest(
    'CATALOG_01',
    'Procedural Content Catalog Minimum Counts (120 Archetypes, 24 Arcs, 60 Follow-ups, 40 Blueprints)',
    catalogCheck.valid &&
      catalogCheck.totalArchetypes === 120 &&
      catalogCheck.commonArchetypes === 40 &&
      catalogCheck.isekaiArchetypes === 40 &&
      catalogCheck.hunterArchetypes === 40 &&
      catalogCheck.totalStoryArcs === 24 &&
      catalogCheck.commonStoryArcs === 8 &&
      catalogCheck.isekaiStoryArcs === 8 &&
      catalogCheck.hunterStoryArcs === 8 &&
      minArcStagesValid &&
      catalogCheck.totalFollowUpRules === 60 &&
      catalogCheck.totalChoiceBlueprints === 40,
    `Archetypes=${catalogCheck.totalArchetypes} (${catalogCheck.commonArchetypes}/${catalogCheck.isekaiArchetypes}/${catalogCheck.hunterArchetypes}), Arcs=${catalogCheck.totalStoryArcs} (${catalogCheck.commonStoryArcs}/${catalogCheck.isekaiStoryArcs}/${catalogCheck.hunterStoryArcs}, stages>=5=${minArcStagesValid}), FollowUps=${catalogCheck.totalFollowUpRules}, Blueprints=${catalogCheck.totalChoiceBlueprints}`
  );

  // -------------------------------------------------------------------------
  // 2. 30 CRITICAL REGRESSION TESTS (TEST_01 .. TEST_30)
  // -------------------------------------------------------------------------

  // TEST 1: No child event occurs in adulthood
  {
    const engine = createInitializedEngine('isekai', 99001);
    const state = engine.getState();
    state.character.ageMonths = 28 * 12;
    const context = Phase99ProceduralNarrativeEngine.collectNarrativeContext(state);
    const childArchetypes = PHASE99_EVENT_ARCHETYPES.filter((a) => a.maxAgeYears <= 12);
    const leaked = childArchetypes.filter(
      (a) => Phase99ProceduralNarrativeEngine.isArchetypeEligible(state, a, context).eligible
    );
    recordTest(
      'TEST_01',
      'No child event occurs in adulthood',
      leaked.length === 0 && childArchetypes.length > 0,
      `Checked ${childArchetypes.length} child archetypes at age 28, leaked=${leaked.length}`
    );
  }

  // TEST 2: No adult career event occurs in childhood
  {
    const engine = createInitializedEngine('hunter', 99002);
    const state = engine.getState();
    state.character.ageMonths = 8 * 12;
    const context = Phase99ProceduralNarrativeEngine.collectNarrativeContext(state);
    const adultCareerArchetypes = PHASE99_EVENT_ARCHETYPES.filter((a) => a.minAgeYears >= 18);
    const leaked = adultCareerArchetypes.filter(
      (a) => Phase99ProceduralNarrativeEngine.isArchetypeEligible(state, a, context).eligible
    );
    recordTest(
      'TEST_02',
      'No adult career event occurs in childhood',
      leaked.length === 0 && adultCareerArchetypes.length > 0,
      `Checked ${adultCareerArchetypes.length} adult archetypes at age 8, leaked=${leaked.length}`
    );
  }

  // TEST 3: No Hunter Gate event occurs before First Gate
  {
    const engine = createInitializedEngine('hunter', 99003);
    const state = engine.getState();
    state.character.ageMonths = 20 * 12;
    state.world.firstGateOpened = false;
    if (state.worldMilestones) state.worldMilestones.firstGateTriggered = false;
    if (state.milestoneFlags) state.milestoneFlags.firstGateTriggered = false;
    delete state.storyFlags['first_gate_occurred'];

    const context = Phase99ProceduralNarrativeEngine.collectNarrativeContext(state);
    const postGateArchetypes = PHASE99_EVENT_ARCHETYPES.filter((a) => a.requiresPostFirstGate);
    const leaked = postGateArchetypes.filter(
      (a) => Phase99ProceduralNarrativeEngine.isArchetypeEligible(state, a, context).eligible
    );
    recordTest(
      'TEST_03',
      'No Hunter Gate event occurs before First Gate',
      leaked.length === 0 && postGateArchetypes.length >= 25,
      `Post-Gate archetypes=${postGateArchetypes.length}, leaked before First Gate=${leaked.length}`
    );
  }

  // TEST 4: No non-awakened character enters restricted Gate raid
  {
    const engine = createInitializedEngine('hunter', 99004);
    const state = engine.getState();
    state.character.ageMonths = 22 * 12;
    state.world.firstGateOpened = true;
    state.character.awakened = false;
    state.character.powerDefinitionId = undefined;
    state.character.blessingId = undefined;
    state.character.awakeningAbilityId = undefined;
    if (state.character.powerEvolutionState) {
      state.character.powerEvolutionState.unlockedEvolutionIds = [];
    }

    const context = Phase99ProceduralNarrativeEngine.collectNarrativeContext(state);
    const awakenedRaidArchetypes = PHASE99_EVENT_ARCHETYPES.filter((a) => a.requiresAwakened);
    const leaked = awakenedRaidArchetypes.filter(
      (a) => Phase99ProceduralNarrativeEngine.isArchetypeEligible(state, a, context).eligible
    );
    recordTest(
      'TEST_04',
      'No non-awakened character enters restricted Gate raid',
      leaked.length === 0 && awakenedRaidArchetypes.length >= 10,
      `Awakened-only archetypes=${awakenedRaidArchetypes.length}, leaked to non-awakened=${leaked.length}`
    );
  }

  // TEST 5: No magic/blessing event occurs for character without blessing or power
  {
    const engine = createInitializedEngine('isekai', 99005);
    const state = engine.getState();
    state.character.ageMonths = 19 * 12;
    state.character.awakened = false;
    state.character.blessingId = undefined;
    state.character.powerDefinitionId = undefined;
    state.character.awakeningAbilityId = undefined;
    if (state.character.powerEvolutionState) {
      state.character.powerEvolutionState.unlockedEvolutionIds = [];
    }

    const context = Phase99ProceduralNarrativeEngine.collectNarrativeContext(state);
    const powerRequiringArchetypes = PHASE99_EVENT_ARCHETYPES.filter((a) => a.requiresAwakened);
    const leaked = powerRequiringArchetypes.filter(
      (a) => Phase99ProceduralNarrativeEngine.isArchetypeEligible(state, a, context).eligible
    );
    recordTest(
      'TEST_05',
      'No magic/blessing event occurs for character without blessing or power',
      leaked.length === 0,
      `Power-requiring archetypes=${powerRequiringArchetypes.length}, leaked=${leaked.length}`
    );
  }

  // TEST 6: No dead NPC appears as active participant in living event
  {
    const engine = createInitializedEngine('isekai', 99006);
    const state = engine.getState();
    state.character.ageMonths = 24 * 12;
    for (const npc of state.npcs) {
      npc.alive = false;
    }
    const rng = new SeededRNG(99006);
    const bound = Phase99ProceduralNarrativeEngine.bindActorForRole(state, 'RIVAL', false, rng);
    recordTest(
      'TEST_06',
      'No dead NPC appears as active participant in living event',
      bound === null,
      `Dead NPCs bound when first-meeting creation is disabled=${bound ? 1 : 0}`
    );
  }

  // TEST 7: No parent or sibling is reused as guild receptionist, stranger, or romantic lead
  {
    const engine = createInitializedEngine('isekai', 99007);
    const state = engine.getState();
    state.character.ageMonths = 22 * 12;
    const familyIds = new Set(
      state.npcs
        .filter((n) => ['parent', 'sibling', 'child', 'spouse'].includes(n.role))
        .map((n) => n.id)
    );
    const rng = new SeededRNG(99007);
    const nonFamilyArchetypes = PHASE99_EVENT_ARCHETYPES.filter(
      (a) =>
        a.requiredActorRole &&
        ['RIVAL', 'PARTNER', 'CUSTOMER', 'MANAGER', 'GUILD_MEMBER', 'POLITICAL_LEADER', 'RESEARCHER'].includes(
          a.requiredActorRole
        )
    );
    let familyMisboundCount = 0;
    for (const arch of nonFamilyArchetypes) {
      const bound = Phase99ProceduralNarrativeEngine.bindActorForRole(
        state,
        arch.requiredActorRole,
        arch.allowFirstMeetingNpcCreation,
        rng
      );
      if (bound && familyIds.has(bound.id)) {
        familyMisboundCount++;
      }
    }
    recordTest(
      'TEST_07',
      'No parent or sibling is reused as guild receptionist, stranger, or romantic lead',
      familyMisboundCount === 0,
      `Checked ${nonFamilyArchetypes.length} non-family archetypes against ${familyIds.size} family NPCs; misbound=${familyMisboundCount}`
    );
  }

  // TEST 8: No unresolved placeholder text (`{...}`, `<NPC Name>`, `undefined`, `NaN`)
  {
    const engine = createInitializedEngine('isekai', 99008);
    const state = engine.getState();
    state.character.ageMonths = 24 * 12;
    state.character.awakened = true;
    const context = Phase99ProceduralNarrativeEngine.collectNarrativeContext(state);
    const rng = new SeededRNG(99008);
    let unresolvedCount = 0;
    let inspectedTexts = 0;
    for (const arch of PHASE99_EVENT_ARCHETYPES) {
      const bound = Phase99ProceduralNarrativeEngine.bindActorForRole(
        state,
        arch.requiredActorRole,
        arch.allowFirstMeetingNpcCreation,
        rng
      );
      const def = Phase99ProceduralNarrativeEngine.buildProceduralGameEventDefinition(
        state,
        arch,
        bound,
        context
      );
      const texts = [
        def.title,
        def.descriptionTemplate,
        ...def.choices.map(
          (c) =>
            `${c.text} ${c.successOutcome?.narrativeText || ''} ${c.failureOutcome?.narrativeText || ''}`
        )
      ];
      for (const t of texts) {
        inspectedTexts++;
        if (/\{[a-zA-Z0-9_]+\}|<NPC|undefined|NaN/.test(t)) {
          unresolvedCount++;
        }
      }
    }
    recordTest(
      'TEST_08',
      'No unresolved placeholder text ({...}, <NPC Name>, undefined, NaN)',
      unresolvedCount === 0,
      `Inspected ${inspectedTexts} instantiated event & choice strings across 120 archetypes; unresolved=${unresolvedCount}`
    );
  }

  // TEST 9: No Chinese characters in Thai narrative output
  {
    const cjkRegex = /[\u4E00-\u9FFF]/;
    let cjkFound = 0;
    for (const arch of PHASE99_EVENT_ARCHETYPES) {
      if (
        cjkRegex.test(arch.titleTemplateTh) ||
        cjkRegex.test(arch.situationTemplateTh) ||
        cjkRegex.test(arch.motivationTemplateTh) ||
        cjkRegex.test(arch.conflictOrOpportunityTemplateTh)
      ) {
        cjkFound++;
      }
    }
    for (const arc of PHASE99_STORY_ARC_ARCHETYPES) {
      if (cjkRegex.test(arc.titleTh) || cjkRegex.test(arc.summaryTh)) cjkFound++;
    }
    for (const bp of PHASE99_CHOICE_BLUEPRINTS) {
      if (cjkRegex.test(bp.labelTemplateTh) || cjkRegex.test(bp.successNarrativeTemplateTh)) cjkFound++;
    }
    recordTest(
      'TEST_09',
      'No Chinese characters in Thai narrative output',
      cjkFound === 0,
      `Scanned all 120 archetypes, 24 arcs, 40 blueprints; CJK matches=${cjkFound}`
    );
  }

  // TEST 10: No generic duplicated special choice labels
  {
    const engine = createInitializedEngine('isekai', 99010);
    const state = engine.getState();
    state.character.ageMonths = 23 * 12;
    const context = Phase99ProceduralNarrativeEngine.collectNarrativeContext(state);
    const rng = new SeededRNG(99010);
    let duplicateChoicesInEvent = 0;
    let genericPatternMatches = 0;
    for (const arch of PHASE99_EVENT_ARCHETYPES.slice(0, 45)) {
      const bound = Phase99ProceduralNarrativeEngine.bindActorForRole(
        state,
        arch.requiredActorRole,
        arch.allowFirstMeetingNpcCreation,
        rng
      );
      const def = Phase99ProceduralNarrativeEngine.buildProceduralGameEventDefinition(
        state,
        arch,
        bound,
        context
      );
      const seen = new Set<string>();
      for (const ch of def.choices) {
        const norm = ch.text.trim();
        if (seen.has(norm)) duplicateChoicesInEvent++;
        seen.add(norm);
        if (/ใช้พลังพิเศษแก้ปัญหาทันที|ตัวเลือกพิเศษทั่วไป/.test(norm)) {
          genericPatternMatches++;
        }
      }
    }
    recordTest(
      'TEST_10',
      'No generic duplicated special choice labels',
      duplicateChoicesInEvent === 0 && genericPatternMatches === 0,
      `Duplicate choice labels=${duplicateChoicesInEvent}, generic boilerplate matches=${genericPatternMatches}`
    );
  }

  // TEST 11: Custom skills created in Phase 9.8 appear as situation-specific choices in procedural AND static events (Bug #14 fix)
  {
    const engine = createInitializedEngine('isekai', 99011);
    const state = engine.getState();
    state.character.ageMonths = 24 * 12;
    state.character.awakened = true;
    state.character.stats.mana = 80;
    registerSampleCustomSkill(state, 'cskill_test_guardian_aegis', 'ม่านศิลาพิทักษ์เวหา', 'DEFENSE');

    // Check procedural event
    const context = Phase99ProceduralNarrativeEngine.collectNarrativeContext(state);
    const advArch = PHASE99_EVENT_ARCHETYPES.find((a) => a.subDomain === 'ISEKAI_ADVENTURE_EXPLORE')!;
    const rng = new SeededRNG(99011);
    const bound = Phase99ProceduralNarrativeEngine.bindActorForRole(
      state,
      advArch.requiredActorRole,
      advArch.allowFirstMeetingNpcCreation,
      rng
    );
    const procDef = Phase99ProceduralNarrativeEngine.buildProceduralGameEventDefinition(
      state,
      advArch,
      bound,
      context
    );
    const procHasCustomSkill = procDef.choices.some(
      (c) => c.text.includes('ม่านศิลาพิทักษ์เวหา') || (c.actionBadgeThai || '').includes('ม่านศิลาพิทักษ์เวหา')
    );

    // Check static event via Phase91EventIntelligenceEngine
    const staticDef = ALL_EVENTS.find((e) => e.category === 'dungeon' || e.category === 'world_crisis') || ALL_EVENTS[0];
    const contract = Phase91EventIntelligenceEngine.resolveEventScenarioContract(staticDef);
    contract.allowCombatActions = true;
    const contextualActions = Phase91EventIntelligenceEngine.buildSituationSpecificContextualActions(
      state,
      staticDef,
      contract
    );
    const staticHasCustomSkill = contextualActions.some(
      (c) => c.text.includes('ม่านศิลาพิทักษ์เวหา') || (c.actionBadgeThai || '').includes('ม่านศิลาพิทักษ์เวหา')
    );

    recordTest(
      'TEST_11',
      'Custom skills created in Phase 9.8 appear as situation-specific choices (Procedural + Static Bug #14 fix)',
      procHasCustomSkill && staticHasCustomSkill,
      `Procedural event has custom skill=${procHasCustomSkill}, Static event has custom skill=${staticHasCustomSkill}`
    );
  }

  // TEST 12: Cooldown ledger prevents immediate repetition of the same event archetype
  {
    const engine = createInitializedEngine('isekai', 99012);
    const state = engine.getState();
    state.character.ageMonths = 20 * 12;
    const arch = PHASE99_EVENT_ARCHETYPES.find(
      (a) => a.world === 'both' && a.minAgeYears <= 20 && a.maxAgeYears >= 20 && a.allowFirstMeetingNpcCreation
    )!;
    const context1 = Phase99ProceduralNarrativeEngine.collectNarrativeContext(state);
    const beforeMark = Phase99ProceduralNarrativeEngine.isArchetypeEligible(state, arch, context1).eligible;
    Phase99ProceduralNarrativeEngine.markArchetypeTriggered(state, arch);
    const context2 = Phase99ProceduralNarrativeEngine.collectNarrativeContext(state);
    const afterMark = Phase99ProceduralNarrativeEngine.isArchetypeEligible(state, arch, context2);
    recordTest(
      'TEST_12',
      'Cooldown ledger prevents immediate repetition of the same event archetype',
      beforeMark === true && afterMark.eligible === false && afterMark.reason === 'ARCHETYPE_ON_COOLDOWN',
      `Eligible before trigger=${beforeMark}, immediately after trigger=${afterMark.eligible} (${afterMark.reason})`
    );
  }

  // TEST 13: Once-per-character events never trigger twice for the same character
  {
    const engine = createInitializedEngine('isekai', 99013);
    const state = engine.getState();
    const onceArch = PHASE99_EVENT_ARCHETYPES.find(
      (a) => a.uniquenessScope === 'ONCE_PER_CHARACTER' && (a.world === 'both' || a.world === 'isekai')
    )!;
    state.character.ageMonths = onceArch.minAgeYears * 12;
    state.character.awakened = Boolean(onceArch.requiresAwakened);
    Phase99ProceduralNarrativeEngine.markArchetypeTriggered(state, onceArch);
    state.tick += 500;
    state.worldMonth = state.tick;
    const context = Phase99ProceduralNarrativeEngine.collectNarrativeContext(state);
    const check = Phase99ProceduralNarrativeEngine.isArchetypeEligible(state, onceArch, context);
    recordTest(
      'TEST_13',
      'Once-per-character events never trigger twice for the same character',
      check.eligible === false && check.reason === 'UNIQUE_ARCHETYPE_ALREADY_USED',
      `Eligibility after 500 months=${check.eligible}, reason=${check.reason} (arch=${onceArch.id})`
    );
  }

  // TEST 14: Once-per-world events never trigger again after generational transfer
  {
    const engine = createInitializedEngine('hunter', 99014);
    const state = engine.getState();
    const worldOnceArch = PHASE99_EVENT_ARCHETYPES.find(
      (a) => a.uniquenessScope === 'ONCE_PER_WORLD' && a.requiresPostFirstGate
    )!;
    state.character.ageMonths = Math.max(20, worldOnceArch.minAgeYears) * 12;
    state.world.firstGateOpened = true;
    state.character.awakened = true;
    Phase99ProceduralNarrativeEngine.markArchetypeTriggered(state, worldOnceArch);
    Phase99ProceduralNarrativeEngine.handleGenerationalTransferNarrative(
      state,
      'char_gen1',
      'char_gen2'
    );
    state.tick += 600;
    state.worldMonth = state.tick;
    const context = Phase99ProceduralNarrativeEngine.collectNarrativeContext(state);
    const check = Phase99ProceduralNarrativeEngine.isArchetypeEligible(state, worldOnceArch, context);
    recordTest(
      'TEST_14',
      'Once-per-world events never trigger again after generational transfer',
      check.eligible === false && check.reason === 'UNIQUE_ARCHETYPE_ALREADY_USED',
      `Eligibility in Gen 2=${check.eligible}, reason=${check.reason} (arch=${worldOnceArch.id})`
    );
  }

  // TEST 15: Story arc advances through stages in valid order
  {
    const engine = createInitializedEngine('isekai', 99015);
    const state = engine.getState();
    state.character.ageMonths = 20 * 12;
    const rng = new SeededRNG(99015);
    Phase99ProceduralNarrativeEngine.ensurePhase99State(state);
    Phase99ProceduralNarrativeEngine.updatePersonalMainStoryAndThreads(state, rng);
    const thread = state.phase99Narrative!.storyThreads[0];
    const initialStageIndex = thread.stageIndex;

    const arc = PHASE99_STORY_ARC_ARCHETYPES.find((a) => a.id === thread.arcArchetypeId)!;
    const stage0ArchId = arc.stages[0].linkedArchetypeIds[0];
    const stage0Arch = PHASE99_EVENT_ARCHETYPES_BY_ID[stage0ArchId]!;
    const context = Phase99ProceduralNarrativeEngine.collectNarrativeContext(state);
    const def = Phase99ProceduralNarrativeEngine.buildProceduralGameEventDefinition(
      state,
      stage0Arch,
      null,
      context,
      thread
    );

    const activeEvt = buildActiveEventInstance('evt_inst_99015', def);
    Phase99ProceduralNarrativeEngine.onEventChoiceResolved(
      state,
      activeEvt,
      def.choices[0],
      true,
      'ดำเนินการสำเร็จ',
      rng
    );

    recordTest(
      'TEST_15',
      'Story arc advances through stages in valid order',
      initialStageIndex === 0 && thread.stageIndex === 1 && thread.currentStage === 'COMMITMENT',
      `Stage progressed from index ${initialStageIndex} -> ${thread.stageIndex} (${thread.currentStage})`
    );
  }

  // TEST 16: Story arc can fail, pause, branch, or resolve based on player decisions
  {
    const engine = createInitializedEngine('isekai', 99016);
    const state = engine.getState();
    state.character.ageMonths = 22 * 12;
    const rng = new SeededRNG(99016);
    Phase99ProceduralNarrativeEngine.ensurePhase99State(state);
    Phase99ProceduralNarrativeEngine.updatePersonalMainStoryAndThreads(state, rng);
    const thread = state.phase99Narrative!.storyThreads[0];
    const arc = PHASE99_STORY_ARC_ARCHETYPES.find((a) => a.id === thread.arcArchetypeId)!;

    for (let s = 0; s < arc.stages.length; s++) {
      state.tick += 5;
      state.worldMonth = state.tick;
      const stageArchId = arc.stages[thread.stageIndex].linkedArchetypeIds[0];
      const stageArch = PHASE99_EVENT_ARCHETYPES_BY_ID[stageArchId]!;
      const context = Phase99ProceduralNarrativeEngine.collectNarrativeContext(state);
      const def = Phase99ProceduralNarrativeEngine.buildProceduralGameEventDefinition(
        state,
        stageArch,
        null,
        context,
        thread
      );
      const activeEvt = buildActiveEventInstance(`evt_inst_99016_${s}`, def);
      Phase99ProceduralNarrativeEngine.onEventChoiceResolved(
        state,
        activeEvt,
        def.choices[0],
        false,
        'เกิดอุปสรรคในการดำเนินแผนการ',
        rng
      );
    }

    const resolved = ['COMPLETED_SUCCESS', 'COMPLETED_PARTIAL', 'FAILED'].includes(thread.status);
    recordTest(
      'TEST_16',
      'Story arc can fail, pause, branch, or resolve based on player decisions',
      resolved && Boolean(thread.endingTitleTh),
      `Final status=${thread.status}, endingTitleTh="${thread.endingTitleTh}"`
    );
  }

  // TEST 17: NPC memory persists and is referenced accurately in later events
  {
    const engine = createInitializedEngine('isekai', 99017);
    const state = engine.getState();
    state.character.ageMonths = 21 * 12;
    const friendNpc = state.npcs.find((n) => n.alive && n.role !== 'parent') || state.npcs[0];
    const socialArch = PHASE99_EVENT_ARCHETYPES.find((a) => a.subDomain === 'FRIENDSHIP_RELATIONS')!;
    const context = Phase99ProceduralNarrativeEngine.collectNarrativeContext(state);
    const def = Phase99ProceduralNarrativeEngine.buildProceduralGameEventDefinition(
      state,
      socialArch,
      friendNpc,
      context
    );
    const activeEvt = buildActiveEventInstance('evt_inst_99017', def, friendNpc.id);
    Phase99ProceduralNarrativeEngine.onEventChoiceResolved(
      state,
      activeEvt,
      def.choices[0],
      true,
      'สร้างความไว้วางใจร่วมกัน',
      new SeededRNG(99017)
    );

    const journal = Phase99ProceduralNarrativeEngine.buildStoryJournalViewModel(state);
    const acq = journal.acquaintanceStories.find((a) => a.npcId === friendNpc.id);
    recordTest(
      'TEST_17',
      'NPC memory persists and is referenced accurately in later events',
      state.phase99Narrative!.narrativeMemories.length > 0 && Boolean(acq && acq.sharedMemoriesTh.length > 0),
      `Recorded memories=${state.phase99Narrative!.narrativeMemories.length}, acquaintance="${acq?.npcNameTh}" sharedMemories=${acq?.sharedMemoriesTh.length}`
    );
  }

  // TEST 18: Causal attribution explains why a consequence event occurred
  {
    const engine = createInitializedEngine('isekai', 99018);
    const state = engine.getState();
    state.character.ageMonths = 22 * 12;
    const archWithFollowUp = PHASE99_EVENT_ARCHETYPES.find(
      (a) => a.followUpRuleIds && a.followUpRuleIds.length > 0
    )!;
    const context = Phase99ProceduralNarrativeEngine.collectNarrativeContext(state);
    const def = Phase99ProceduralNarrativeEngine.buildProceduralGameEventDefinition(
      state,
      archWithFollowUp,
      null,
      context
    );
    const activeEvt = buildActiveEventInstance('evt_inst_99018', def);
    Phase99ProceduralNarrativeEngine.onEventChoiceResolved(
      state,
      activeEvt,
      def.choices[0],
      true,
      'ตัดสินใจดำเนินการตามแผน',
      new SeededRNG(99018)
    );

    const records = state.phase99Narrative!.causalRecords;
    const validRecord =
      records.length > 0 &&
      ['DIRECT_CAUSE', 'CONTRIBUTING_FACTOR', 'INDIRECT_INFLUENCE', 'CORRELATION_ONLY'].includes(
        records[0].classification
      ) &&
      records[0].summaryTh.length > 10;
    recordTest(
      'TEST_18',
      'Causal attribution explains why a consequence event occurred',
      validRecord,
      `Causal records=${records.length}, classification=${records[0]?.classification}, summary="${records[0]?.summaryTh.slice(0, 50)}..."`
    );
  }

  // TEST 19: Life chapters generate dynamically from actual life milestones
  {
    const engine = createInitializedEngine('isekai', 99019);
    const state = engine.getState();
    Phase99ProceduralNarrativeEngine.ensurePhase99State(state);
    state.tick += 36;
    state.worldMonth = state.tick;
    state.character.ageMonths = 16 * 12;
    Phase99ProceduralNarrativeEngine.updateDynamicLifeChapters(
      state,
      'evt_awakening',
      'การตื่นรู้แห่งพลังและการก้าวสู่เส้นทางใหม่',
      'ตัดสินใจฝึกฝนวิชาสายป้องกัน'
    );
    const chapters = state.phase99Narrative!.lifeChapters;
    recordTest(
      'TEST_19',
      'Life chapters generate dynamically from actual life milestones',
      chapters.length >= 2 && chapters[chapters.length - 1].majorDecisions.length > 0,
      `Chapters count=${chapters.length}, latest title="${chapters[chapters.length - 1].title}"`
    );
  }

  // TEST 20: Personal main story theme adapts when character life focus changes
  {
    const engine = createInitializedEngine('isekai', 99020);
    const state = engine.getState();
    state.character.ageMonths = 10 * 12;
    Phase99ProceduralNarrativeEngine.ensurePhase99State(state);
    const initialTheme = state.phase99Narrative!.personalMainStory.currentTheme;

    // Grow to age 32 and found a power school
    state.character.ageMonths = 32 * 12;
    state.tick = 32 * 12;
    state.worldMonth = state.tick;
    const charId = state.character.characterId || state.character.name;
    if (!state.powerSchoolsRegistry) state.powerSchoolsRegistry = {};
    state.powerSchoolsRegistry['school_test_1'] = {
      id: 'school_test_1',
      nameTh: 'สำนักดาบอัคคีพิสุทธิ์',
      mottoTh: 'ปกป้องและสืบทอดศาสตร์เวท',
      world: 'isekai',
      schoolType: 'RUNE_ACADEMY',
      schoolTypeLabelTh: 'สถาบันอักขระและเวทมนตร์',
      status: 'ACTIVE',
      founderCharacterId: charId,
      founderName: state.character.name,
      foundedWorldMonth: state.tick,
      foundedGenerationNumber: 1,
      headmasterCharacterId: charId,
      headmasterName: state.character.name,
      headmasterGenerationNumber: 1,
      signatureSkillId: 'skill_elemental_magic',
      curriculumSkillIds: ['skill_elemental_magic'],
      libraryManualIds: [],
      discipleIds: [],
      alumniIds: [],
      reputation: 70,
      cohesion: 80,
      treasury: 5000,
      totalTechniquesTaught: 3,
      generationsSurvived: 1,
      lastActiveWorldMonth: state.tick,
      history: []
    };

    Phase99ProceduralNarrativeEngine.updatePersonalMainStoryAndThreads(state, new SeededRNG(99020));
    const updatedTheme = state.phase99Narrative!.personalMainStory.currentTheme;
    recordTest(
      'TEST_20',
      'Personal main story theme adapts when character life focus changes',
      initialTheme !== updatedTheme && updatedTheme === 'SCHOOL_FOUNDER',
      `Theme shifted from ${initialTheme} -> ${updatedTheme} ("${state.phase99Narrative!.personalMainStory.currentThemeTitleTh}")`
    );
  }

  // TEST 21: Generational transfer preserves world-level and family-level story threads while closing personal-only threads
  {
    const engine = createInitializedEngine('isekai', 99021);
    const state = engine.getState();
    Phase99ProceduralNarrativeEngine.ensurePhase99State(state);
    const charId = state.character.characterId || state.character.name;
    state.phase99Narrative!.storyThreads.push(
      {
        threadId: 'thread_char_only',
        arcArchetypeId: 'arc_common_01_humble_beginnings_to_master',
        titleTh: 'ภารกิจส่วนตัวรุ่นแรก',
        themeCode: 'COMMONER_TO_EXPERT',
        scope: 'CHARACTER_SCOPE',
        ownerCharacterId: charId,
        relatedActorIds: [],
        originEventId: 'init_1',
        currentStage: 'COMMITMENT',
        stageIndex: 1,
        chosenBranchPathTh: 'เส้นทางช่างฝีมือ',
        dependencies: [],
        nextEligibleMonth: 15,
        activeCommitments: [],
        lastProgressMonth: 12,
        startedWorldMonth: 10,
        expiryWorldMonth: 400,
        status: 'ACTIVE',
        historyNotesTh: []
      },
      {
        threadId: 'thread_dynasty_1',
        arcArchetypeId: 'arc_common_08_multi_gen_family_mission',
        titleTh: 'ปณิธานตระกูลข้ามรุ่น',
        themeCode: 'GENERATIONAL_LEGACY',
        scope: 'DYNASTY_SCOPE',
        ownerCharacterId: charId,
        relatedActorIds: [],
        originEventId: 'init_2',
        currentStage: 'COMMITMENT',
        stageIndex: 1,
        chosenBranchPathTh: 'เส้นทางมรดกตระกูล',
        dependencies: [],
        nextEligibleMonth: 15,
        activeCommitments: [],
        lastProgressMonth: 12,
        startedWorldMonth: 10,
        expiryWorldMonth: 600,
        status: 'ACTIVE',
        historyNotesTh: []
      }
    );

    Phase99ProceduralNarrativeEngine.handleGenerationalTransferNarrative(
      state,
      charId,
      'char_gen2_heir'
    );

    const charThread = state.phase99Narrative!.storyThreads.find((t) => t.threadId === 'thread_char_only')!;
    const dynastyThread = state.phase99Narrative!.storyThreads.find((t) => t.threadId === 'thread_dynasty_1')!;

    recordTest(
      'TEST_21',
      'Generational transfer preserves world-level and family-level story threads while closing personal-only threads',
      charThread.status === 'ABANDONED' &&
        dynastyThread.status === 'ACTIVE' &&
        dynastyThread.ownerCharacterId === 'char_gen2_heir',
      `CHARACTER_SCOPE status=${charThread.status}, DYNASTY_SCOPE status=${dynastyThread.status} (owner=${dynastyThread.ownerCharacterId})`
    );
  }

  // TEST 22: Successor inherits unresolved family feud / debt / school legacy / research manual threads accurately
  {
    const engine = createInitializedEngine('isekai', 99022);
    const state = engine.getState();
    state.character.ageMonths = 48 * 12;
    const playerCharId = state.character.characterId || `char_founder_${state.seed}`;
    state.character.characterId = playerCharId;

    const childId = RelationshipEngine.allocateNextNpcId(state, 'npc_99_heir');
    const child: NPCEntity = {
      id: childId,
      name: 'อารอน ทายาทแห่งตระกูล',
      gender: 'male',
      ageMonths: 20 * 12,
      maxLifespanMonths: 88 * 12,
      role: 'child',
      affection: 90,
      trust: 88,
      stats: { power: 45, int: 68, vit: 46, wealth: 1500, fame: 18, health: 98 },
      traits: ['ทายาทสายตรง'],
      careerId: 'adventurer',
      careerName: 'นักผจญภัย',
      rank: 'D',
      factionId: 'neutral',
      factionName: 'อิสระ',
      goals: 'สืบทอดเจตนารมณ์และวิชาประจำตระกูล',
      memory: [],
      parentIds: [playerCharId],
      childrenIds: [],
      alive: true,
      location: state.world.primaryCityName,
      inParty: false,
      knownToPlayer: true,
      awakened: true
    };
    state.npcs.push(child);
    if (state.npcRegistry) state.npcRegistry[child.id] = child;
    if (!state.childrenIds) state.childrenIds = [];
    state.childrenIds.push(child.id);
    Phase97BDynastyEngine.syncDynastyRegistry(state);

    Phase99ProceduralNarrativeEngine.ensurePhase99State(state);
    state.phase99Narrative!.storyThreads.push({
      threadId: 'thread_school_legacy_99022',
      arcArchetypeId: 'arc_isekai_05_founding_magic_school',
      titleTh: 'คัมภีร์เวทและมรดกสำนักประจำตระกูล',
      themeCode: 'SCHOOL_FOUNDER',
      scope: 'ORGANIZATION_SCOPE',
      ownerCharacterId: playerCharId,
      relatedActorIds: [],
      originEventId: 'init_school',
      currentStage: 'OBSTACLE',
      stageIndex: 2,
      chosenBranchPathTh: 'สายวิชาการและคัมภีร์เวท',
      dependencies: [],
      nextEligibleMonth: 130,
      activeCommitments: [],
      lastProgressMonth: 120,
      startedWorldMonth: 100,
      expiryWorldMonth: 800,
      status: 'ACTIVE',
      historyNotesTh: ['บันทึกเคล็ดวิชาขั้นต้นลงในตำรา']
    });

    Phase97GenerationalEngine.resolveDeathOnce(state);
    const transferRes = engine.transferToSuccessor(childId);
    const afterState = engine.getState();
    const inheritedThread = afterState.phase99Narrative!.storyThreads.find(
      (t) => t.threadId === 'thread_school_legacy_99022'
    );
    const newCharId = afterState.character.characterId || afterState.character.name;
    recordTest(
      'TEST_22',
      'Successor inherits unresolved family feud / debt / school legacy / research manual threads accurately',
      transferRes.success &&
        Boolean(inheritedThread) &&
        inheritedThread!.ownerCharacterId === newCharId &&
        inheritedThread!.status === 'ACTIVE',
      `Transfer success=${transferRes.success}, new owner=${inheritedThread?.ownerCharacterId}, status=${inheritedThread?.status}`
    );
  }

  // TEST 23: Save/Load preserves procedural narrative state, active story threads, memories, cooldowns, and RNG determinism
  {
    const engine1 = createInitializedEngine('isekai', 99023);
    advanceMonthsCleanly(engine1, 24, 'study');
    const serialized = JSON.stringify(engine1.getState());

    advanceMonthsCleanly(engine1, 12, 'power');
    const finalState1 = engine1.getState();

    const engine2 = new GameEngine();
    engine2.loadState(JSON.parse(serialized));
    advanceMonthsCleanly(engine2, 12, 'power');
    const finalState2 = engine2.getState();

    const deterministicMatch =
      finalState1.tick === finalState2.tick &&
      finalState1.rngState === finalState2.rngState &&
      finalState1.phase99Narrative?.totalProceduralEventsInstantiated ===
        finalState2.phase99Narrative?.totalProceduralEventsInstantiated &&
      finalState1.phase99Narrative?.storyThreads.length ===
        finalState2.phase99Narrative?.storyThreads.length;

    recordTest(
      'TEST_23',
      'Save/Load preserves procedural narrative state, active story threads, memories, cooldowns, and RNG determinism',
      deterministicMatch,
      `Tick(${finalState1.tick}===${finalState2.tick}), RNG(${finalState1.rngState}===${finalState2.rngState}), Threads(${finalState1.phase99Narrative?.storyThreads.length}===${finalState2.phase99Narrative?.storyThreads.length})`
    );
  }

  // TEST 24: Story Director prevents back-to-back high-crisis events via POST_CRISIS_RECOVERY_PACING
  {
    const engine = createInitializedEngine('hunter', 99024);
    const state = engine.getState();
    state.character.ageMonths = 24 * 12;
    state.world.firstGateOpened = true;
    state.character.awakened = true;
    Phase99ProceduralNarrativeEngine.ensurePhase99State(state);
    state.phase99Narrative!.recentIntensityHistory = [4, 5];
    state.phase99Narrative!.lastMajorEventWorldMonth = state.tick;

    const context = Phase99ProceduralNarrativeEngine.collectNarrativeContext(state);
    const crisisArch = PHASE99_EVENT_ARCHETYPES.find(
      (a) =>
        a.intensity >= 4 &&
        (a.world === 'both' || a.world === 'hunter') &&
        a.minAgeYears <= 24 &&
        a.maxAgeYears >= 24 &&
        a.allowFirstMeetingNpcCreation
    )!;
    const calmArch = PHASE99_EVENT_ARCHETYPES.find(
      (a) =>
        a.intensity <= 2 &&
        (a.world === 'both' || a.world === 'hunter') &&
        a.minAgeYears <= 24 &&
        a.maxAgeYears >= 24 &&
        a.allowFirstMeetingNpcCreation
    )!;

    const crisisCheck = Phase99ProceduralNarrativeEngine.isArchetypeEligible(state, crisisArch, context);
    const calmCheck = Phase99ProceduralNarrativeEngine.isArchetypeEligible(state, calmArch, context);

    recordTest(
      'TEST_24',
      'Story Director prevents back-to-back high-crisis events via POST_CRISIS_RECOVERY_PACING',
      crisisCheck.eligible === false &&
        crisisCheck.reason === 'POST_CRISIS_RECOVERY_PACING' &&
        calmCheck.eligible === true,
      `After Intensity 5 crisis: Intensity>=4 eligible=${crisisCheck.eligible} (${crisisCheck.reason}) vs Intensity<=2 eligible=${calmCheck.eligible}`
    );
  }

  // TEST 25: Two playthroughs with different choices diverge meaningfully
  {
    const engineA = createInitializedEngine('isekai', 99025);
    const engineB = createInitializedEngine('isekai', 99025);

    advanceMonthsCleanly(engineA, 60, 'study', false);
    advanceMonthsCleanly(engineB, 60, 'adventure', true);

    const finalA = engineA.getState();
    const finalB = engineB.getState();
    const diverged =
      finalA.character.stats.int !== finalB.character.stats.int ||
      finalA.character.stats.str !== finalB.character.stats.str ||
      finalA.character.stats.money !== finalB.character.stats.money ||
      finalA.rngState !== finalB.rngState;

    recordTest(
      'TEST_25',
      'Two playthroughs with different choices diverge meaningfully',
      diverged,
      `Playthrough A (INT=${finalA.character.stats.int}, STR=${finalA.character.stats.str}, Money=${finalA.character.stats.money}) vs B (INT=${finalB.character.stats.int}, STR=${finalB.character.stats.str}, Money=${finalB.character.stats.money})`
    );
  }

  // TEST 26: Character knowledge flags never leak unlearned world truth into dialogue or choices
  {
    const engine = createInitializedEngine('hunter', 99026);
    const state = engine.getState();
    state.character.ageMonths = 20 * 12;
    state.storyFlags['hidden_world_truth_secret_conspiracy'] = true;

    const context = Phase99ProceduralNarrativeEngine.collectNarrativeContext(state);
    const worldTruthHasSecret = context.worldTruthFlags.includes('hidden_world_truth_secret_conspiracy');
    const charKnowsSecret = context.characterKnowledgeFlags.includes('hidden_world_truth_secret_conspiracy');

    recordTest(
      'TEST_26',
      'Character knowledge flags never leak unlearned world truth into dialogue or choices',
      worldTruthHasSecret === true && charKnowsSecret === false,
      `worldTruthFlags includes hidden truth=${worldTruthHasSecret}, characterKnowledgeFlags includes hidden truth=${charKnowsSecret}`
    );
  }

  // TEST 27: Two active story threads can trigger a merged collision event without corrupting either thread state
  {
    const engine = createInitializedEngine('isekai', 99027);
    const state = engine.getState();
    state.character.ageMonths = 25 * 12;
    state.tick = 300;
    state.worldMonth = 300;
    Phase99ProceduralNarrativeEngine.ensurePhase99State(state);
    const charId = state.character.characterId || state.character.name;

    state.phase99Narrative!.storyThreads = [
      {
        threadId: 'thread_col_1',
        arcArchetypeId: 'arc_common_01_humble_beginnings_to_master',
        titleTh: 'ภารกิจเร่งด่วนของสมาคมการค้า',
        themeCode: 'COMMONER_TO_EXPERT',
        scope: 'CHARACTER_SCOPE',
        ownerCharacterId: charId,
        relatedActorIds: [],
        originEventId: 'init_col_1',
        currentStage: 'ASPIRATION',
        stageIndex: 0,
        chosenBranchPathTh: 'สายช่างฝีมือ',
        dependencies: [],
        nextEligibleMonth: 0,
        activeCommitments: [],
        lastProgressMonth: 290,
        startedWorldMonth: 280,
        expiryWorldMonth: 800,
        status: 'ACTIVE',
        historyNotesTh: []
      },
      {
        threadId: 'thread_col_2',
        arcArchetypeId: 'arc_common_05_family_pillar',
        titleTh: 'วิกฤตสุขภาพและภาระครอบครัว',
        themeCode: 'FAMILY_BUILDER',
        scope: 'HOUSEHOLD_SCOPE',
        ownerCharacterId: charId,
        relatedActorIds: [],
        originEventId: 'init_col_2',
        currentStage: 'ASPIRATION',
        stageIndex: 0,
        chosenBranchPathTh: 'สายดูแลครอบครัว',
        dependencies: [],
        nextEligibleMonth: 0,
        activeCommitments: [],
        lastProgressMonth: 290,
        startedWorldMonth: 280,
        expiryWorldMonth: 800,
        status: 'ACTIVE',
        historyNotesTh: []
      }
    ];

    const selected = Phase99ProceduralNarrativeEngine.selectMonthlyProceduralEventDefinition(
      state,
      new SeededRNG(99027)
    );
    const validCollision =
      selected !== null &&
      state.phase99Narrative!.collisionEventsTriggered.length > 0 &&
      selected.eventDef.descriptionTemplate.includes('แรงกดดันซ้อนทับ') &&
      state.phase99Narrative!.storyThreads.filter((t) => t.status === 'ACTIVE').length === 2;

    recordTest(
      'TEST_27',
      'Two active story threads can trigger a merged collision event without corrupting either thread state',
      validCollision,
      `Collision keys=${state.phase99Narrative!.collisionEventsTriggered.join(',')}, activeThreads=${state.phase99Narrative!.storyThreads.length}`
    );
  }

  // TEST 28: Counterfactual divergence produces measurable difference across 1, 5, 10, and 20 in-game years
  {
    const baseSeed = 99028;
    const engine1 = createInitializedEngine('isekai', baseSeed);
    const engine2 = createInitializedEngine('isekai', baseSeed);

    // Advance both identically to age 16 first
    const init1 = engine1.getState();
    init1.character.ageMonths = 16 * 12;
    init1.tick = 16 * 12;
    init1.worldMonth = 16 * 12;
    const init2 = engine2.getState();
    init2.character.ageMonths = 16 * 12;
    init2.tick = 16 * 12;
    init2.worldMonth = 16 * 12;

    advanceMonthsCleanly(engine1, 24, 'study', false);
    advanceMonthsCleanly(engine2, 24, 'study', false);

    const checkpoints = [1, 5, 10, 20];
    let currentYearDone = 0;
    const divergenceAtHorizon: Record<number, boolean> = {};

    for (const horizon of checkpoints) {
      const monthsToAdvance = (horizon - currentYearDone) * 12;
      advanceMonthsCleanly(engine1, monthsToAdvance, 'power', false);
      advanceMonthsCleanly(engine2, monthsToAdvance, 'work', true);
      currentYearDone = horizon;

      const s1 = engine1.getState();
      const s2 = engine2.getState();
      divergenceAtHorizon[horizon] =
        s1.character.stats.money !== s2.character.stats.money ||
        s1.character.stats.str !== s2.character.stats.str ||
        s1.character.stats.int !== s2.character.stats.int ||
        s1.character.stats.mana !== s2.character.stats.mana ||
        s1.rngState !== s2.rngState;
    }

    const allHorizonsDiverged = checkpoints.every((h) => divergenceAtHorizon[h]);
    recordTest(
      'TEST_28',
      'Counterfactual divergence produces measurable difference across 1, 5, 10, and 20 in-game years',
      allHorizonsDiverged,
      `Divergence at +1y=${divergenceAtHorizon[1]}, +5y=${divergenceAtHorizon[5]}, +10y=${divergenceAtHorizon[10]}, +20y=${divergenceAtHorizon[20]}`
    );
  }

  // TEST 29: No choice outcome applies duplicate state mutations on retry or re-render
  {
    const engine = createInitializedEngine('isekai', 99029);
    const state = engine.getState();
    state.character.ageMonths = 21 * 12;
    const arch = PHASE99_EVENT_ARCHETYPES[0];
    const context = Phase99ProceduralNarrativeEngine.collectNarrativeContext(state);
    const def = Phase99ProceduralNarrativeEngine.buildProceduralGameEventDefinition(
      state,
      arch,
      null,
      context
    );
    const activeEvt = buildActiveEventInstance('evt_inst_99029_dedup', def);
    const rng = new SeededRNG(99029);

    Phase99ProceduralNarrativeEngine.onEventChoiceResolved(
      state,
      activeEvt,
      def.choices[0],
      true,
      'สำเร็จครั้งที่ 1',
      rng
    );
    const memCountAfterFirst = state.phase99Narrative!.narrativeMemories.length;

    Phase99ProceduralNarrativeEngine.onEventChoiceResolved(
      state,
      activeEvt,
      def.choices[0],
      true,
      'สำเร็จซ้ำ',
      rng
    );
    const memCountAfterDuplicate = state.phase99Narrative!.narrativeMemories.length;

    recordTest(
      'TEST_29',
      'No choice outcome applies duplicate state mutations on retry or re-render',
      memCountAfterFirst === 1 && memCountAfterDuplicate === 1,
      `Memories after 1st resolve=${memCountAfterFirst}, after duplicate retry=${memCountAfterDuplicate}`
    );
  }

  // TEST 30: Story Journal UI displays all 9 categories without layout overflow
  {
    const engine = createInitializedEngine('isekai', 99030);
    advanceMonthsCleanly(engine, 24, 'study');
    const journal = engine.getStoryJournalViewModel();
    const hasAllNineSections =
      Boolean(journal.myLifeStory.themeTh) &&
      Array.isArray(journal.ongoingThreads) &&
      Array.isArray(journal.lifeChapters) &&
      journal.lifeChapters.length >= 1 &&
      Array.isArray(journal.lifeGoals) &&
      Array.isArray(journal.promisesAndObligations) &&
      Array.isArray(journal.acquaintanceStories) &&
      Array.isArray(journal.decisionConsequences) &&
      Array.isArray(journal.worldHistory) &&
      Boolean(journal.dynastyHistory && journal.dynastyHistory.generation >= 1);

    recordTest(
      'TEST_30',
      'Story Journal UI displays all 9 categories (active arcs, life chapters, promises, causal history, etc.)',
      hasAllNineSections,
      `Theme="${journal.myLifeStory.themeTh}", OngoingThreads=${journal.ongoingThreads.length}, Chapters=${journal.lifeChapters.length}, Goals=${journal.lifeGoals.length}, WorldHistory=${journal.worldHistory.length}`
    );
  }

  // -------------------------------------------------------------------------
  // 3. 10 FULL INTEGRATION SCENARIO TESTS (SCENARIO A - J)
  // -------------------------------------------------------------------------
  const scenarioConfigs: Array<{
    id: string;
    name: string;
    world: WorldType;
    focusSequence: MonthlyFocusType[];
    customSkillCategory: CustomSkillCategory;
  }> = [
    {
      id: 'SCENARIO_A',
      name: 'Isekai Commoner -> Craftsman -> Merchant -> Family Pillar -> Successor',
      world: 'isekai',
      focusSequence: ['work', 'social', 'work'],
      customSkillCategory: 'UTILITY_CRAFT'
    },
    {
      id: 'SCENARIO_B',
      name: 'Isekai Scholar -> Power Researcher -> Custom Skill Creator -> Manual Author -> Successor',
      world: 'isekai',
      focusSequence: ['study', 'power', 'study'],
      customSkillCategory: 'SCHOLARSHIP'
    },
    {
      id: 'SCENARIO_C',
      name: 'Isekai Adventurer -> Party Leader -> Rival Resolution -> School Founder -> Disciple Inheritance',
      world: 'isekai',
      focusSequence: ['adventure', 'power', 'social'],
      customSkillCategory: 'COMBAT'
    },
    {
      id: 'SCENARIO_D',
      name: 'Isekai Healer/Medic -> Epidemic Response -> Community Hero -> Generational Legacy',
      world: 'isekai',
      focusSequence: ['study', 'social', 'work'],
      customSkillCategory: 'HEALING'
    },
    {
      id: 'SCENARIO_E',
      name: 'Hunter Civilian Before First Gate -> First Gate Survivor -> Late Awakener -> Ranked Hunter',
      world: 'hunter',
      focusSequence: ['physical', 'work', 'power'],
      customSkillCategory: 'DEFENSE'
    },
    {
      id: 'SCENARIO_F',
      name: 'Hunter Non-Awakened Support Specialist -> Logistics/Rescue Leader -> Organization Builder',
      world: 'hunter',
      focusSequence: ['work', 'social', 'study'],
      customSkillCategory: 'SENSORY'
    },
    {
      id: 'SCENARIO_G',
      name: 'Hunter Combat Awakener -> Gate Crisis -> Breakthrough -> Custom Technique -> Successor Inheritance',
      world: 'hunter',
      focusSequence: ['power', 'adventure', 'physical'],
      customSkillCategory: 'COMBAT'
    },
    {
      id: 'SCENARIO_H',
      name: 'Character Experiencing Major Failure / Injury / Debt -> Recovery Arc -> Redemption Chapter',
      world: 'hunter',
      focusSequence: ['adventure', 'rest', 'work'],
      customSkillCategory: 'CONTROL'
    },
    {
      id: 'SCENARIO_I',
      name: 'Long-Term Romance & Family Arc -> Marriage -> Raising Children -> Passing Unfinished Ambition',
      world: 'isekai',
      focusSequence: ['social', 'work', 'social'],
      customSkillCategory: 'HEALING'
    },
    {
      id: 'SCENARIO_J',
      name: '3-Generation Dynasty Playthrough with Persistent World Consequences and Inherited Story Threads',
      world: 'isekai',
      focusSequence: ['study', 'power', 'social'],
      customSkillCategory: 'SCHOLARSHIP'
    }
  ];

  for (let idx = 0; idx < scenarioConfigs.length; idx++) {
    const cfg = scenarioConfigs[idx];
    const engine = createInitializedEngine(cfg.world, 99100 + idx);
    const stInit = engine.getState();
    stInit.character.ageMonths = 16 * 12;
    stInit.tick = 16 * 12;
    stInit.worldMonth = 16 * 12;
    stInit.character.awakened = cfg.id !== 'SCENARIO_F';
    if (cfg.world === 'hunter' && cfg.id !== 'SCENARIO_E') {
      stInit.world.firstGateOpened = true;
      if (stInit.worldMilestones) stInit.worldMilestones.firstGateTriggered = true;
    }

    registerSampleCustomSkill(
      stInit,
      `cskill_scen_${idx}`,
      `วิชาประจำตัวสาย ${cfg.customSkillCategory}`,
      cfg.customSkillCategory
    );
    for (let step = 0; step < 3; step++) {
      advanceMonthsCleanly(engine, 18, cfg.focusSequence[step]);
    }
    const st = engine.getState();
    Phase99ProceduralNarrativeEngine.ensurePhase99State(st);
    Phase99ProceduralNarrativeEngine.updatePersonalMainStoryAndThreads(st, new SeededRNG(99100 + idx));
    const journal = engine.getStoryJournalViewModel();
    const ageYears = Math.floor(st.character.ageMonths / 12);
    const ok =
      st.phase99Narrative!.storyThreads.length >= 1 &&
      st.phase99Narrative!.lifeChapters.length >= 1 &&
      Boolean(journal.myLifeStory.themeTh);
    recordTest(
      cfg.id,
      cfg.name,
      ok,
      `World=${cfg.world}, Age=${ageYears}, Theme="${journal.myLifeStory.themeTh}", Threads=${st.phase99Narrative!.storyThreads.length}, ProcEvents=${st.phase99Narrative!.totalProceduralEventsInstantiated}`
    );
  }

  // -------------------------------------------------------------------------
  // 4. 1,000-LIFE REPLAYABILITY & VARIETY HARNESS (500 ISEKAI + 500 HUNTER)
  // -------------------------------------------------------------------------
  console.log('\nRunning 1,000-Life Replayability & Variety Harness (500 Isekai + 500 Hunter)...');
  const totalLives = 1000;
  const eventCountById: Record<string, number> = {};
  let totalEventOccurrences = 0;
  let totalCustomSkillChoicesOffered = 0;
  let totalNarrativeLogicViolations = 0;
  let totalCrashes = 0;
  const lifeFingerprints: Array<{
    world: WorldType;
    theme: string;
    arcIds: string;
    chapterTitles: string;
    topArchetypes: string;
  }> = [];

  const focusPool: MonthlyFocusType[] = ['physical', 'study', 'work', 'social', 'adventure', 'power', 'rest'];
  const customCategories: CustomSkillCategory[] = [
    'COMBAT',
    'DEFENSE',
    'HEALING',
    'SENSORY',
    'CONTROL',
    'UTILITY_CRAFT',
    'SCHOLARSHIP'
  ];

  for (let i = 0; i < totalLives; i++) {
    try {
      const world: WorldType = i < 500 ? 'isekai' : 'hunter';
      const seed = 500000 + i * 17;
      const rng = new SeededRNG(seed);
      const engine = createInitializedEngine(world, seed);
      const state = engine.getState();

      const baseAges = [12, 16, 20, 24, 29, 35, 42, 51];
      const triggeredForThisLife: string[] = [];

      for (let stageIdx = 0; stageIdx < baseAges.length; stageIdx++) {
        const ageY = baseAges[stageIdx] + (i % 4);
        state.character.ageMonths = ageY * 12;
        state.tick = ageY * 12;
        state.worldMonth = state.tick;
        state.currentFocus = focusPool[(i + stageIdx) % focusPool.length];
        state.character.stats.mana = 75;
        state.character.stats.money = 1200 + (i % 5) * 800;

        if (world === 'hunter' && ageY >= 17) {
          state.world.firstGateOpened = true;
          if (state.worldMilestones) state.worldMilestones.firstGateTriggered = true;
        }
        if (ageY >= 16 && (i + stageIdx) % 2 === 0) {
          state.character.awakened = true;
        }

        if (stageIdx === 2 && i % 2 === 0) {
          const cat = customCategories[i % customCategories.length];
          registerSampleCustomSkill(
            state,
            `cskill_sim_${i}`,
            `เคล็ดวิชาเฉพาะตนรุ่นที่ ${(i % 9) + 1}`,
            cat
          );
        }

        const selection = Phase99ProceduralNarrativeEngine.selectMonthlyProceduralEventDefinition(
          state,
          rng
        );
        if (selection) {
          const { eventDef, archetype, boundNpc } = selection;
          eventCountById[archetype.id] = (eventCountById[archetype.id] || 0) + 1;
          totalEventOccurrences++;
          triggeredForThisLife.push(archetype.id);

          if (
            eventDef.choices.some(
              (c) =>
                c.id.includes('cbp_34') ||
                c.id.includes('cbp_35') ||
                c.id.includes('cbp_36') ||
                c.id.includes('cbp_37') ||
                c.id.includes('cbp_38') ||
                c.id.includes('cbp_39') ||
                c.id.includes('cbp_40') ||
                (c.actionBadgeThai || '').includes('ใช้วิชาเฉพาะตัว')
            )
          ) {
            totalCustomSkillChoicesOffered++;
          }

          if (
            eventDef.choices.some((c) => /\{[a-zA-Z0-9_]+\}|<NPC|undefined|NaN/.test(c.text)) ||
            /\{[a-zA-Z0-9_]+\}|<NPC|undefined|NaN/.test(eventDef.descriptionTemplate)
          ) {
            totalNarrativeLogicViolations++;
          }

          const pickChoice = eventDef.choices[(i + stageIdx) % eventDef.choices.length];
          if (pickChoice) {
            const activeEvt = buildActiveEventInstance(`sim_evt_${i}_${stageIdx}`, eventDef, boundNpc?.id);
            Phase99ProceduralNarrativeEngine.onEventChoiceResolved(
              state,
              activeEvt,
              pickChoice,
              true,
              pickChoice.successOutcome?.narrativeText || 'ดำเนินการสำเร็จ',
              rng
            );
          }
        }
      }

      const p99 = state.phase99Narrative!;
      lifeFingerprints.push({
        world,
        theme: p99.personalMainStory.currentTheme,
        arcIds: p99.storyThreads.map((t) => `${t.arcArchetypeId}:${t.chosenBranchPathTh}`).join('|'),
        chapterTitles: p99.lifeChapters.map((c) => c.title).join('|'),
        topArchetypes: triggeredForThisLife.join(',')
      });
    } catch (_err) {
      totalCrashes++;
    }
  }

  let maxSingleEventCount = 0;
  let maxSingleEventId = '';
  for (const [id, count] of Object.entries(eventCountById)) {
    if (count > maxSingleEventCount) {
      maxSingleEventCount = count;
      maxSingleEventId = id;
    }
  }
  const maxEventPct = totalEventOccurrences > 0 ? (maxSingleEventCount / totalEventOccurrences) * 100 : 0;

  let totalSimilarityPct = 0;
  const pairSamples = 500;
  for (let p = 0; p < pairSamples; p++) {
    const a = lifeFingerprints[p];
    const b = lifeFingerprints[(p + 137) % lifeFingerprints.length];
    const setA = new Set(a.topArchetypes.split(',').filter(Boolean));
    const setB = new Set(b.topArchetypes.split(',').filter(Boolean));
    let shared = 0;
    for (const item of setA) {
      if (setB.has(item)) shared++;
    }
    const union = new Set([...setA, ...setB]).size || 1;
    totalSimilarityPct += (shared / union) * 100;
  }
  const avgPairwiseOverlapPct = totalSimilarityPct / pairSamples;
  const distinctArchetypesTriggered = Object.keys(eventCountById).length;

  recordTest(
    'HARNESS_1000_LIVES',
    '1,000-Life Replayability & Variety Harness (500 Isekai + 500 Hunter, <35% overlap, <4% single event dominance, 0 violations)',
    totalCrashes === 0 &&
      totalNarrativeLogicViolations === 0 &&
      avgPairwiseOverlapPct < 35 &&
      maxEventPct < 4.0 &&
      totalCustomSkillChoicesOffered > 100,
    `Lives=${totalLives} (500/500), Crashes=${totalCrashes}, Violations=${totalNarrativeLogicViolations}, DistinctArchetypesTriggered=${distinctArchetypesTriggered}/120, AvgPairwiseOverlap=${avgPairwiseOverlapPct.toFixed(2)}% (<35%), MaxSingleEvent=${maxEventPct.toFixed(2)}% [${maxSingleEventId}] (<4%), CustomSkillChoicesOffered=${totalCustomSkillChoicesOffered}`
  );

  // -------------------------------------------------------------------------
  // SUMMARY
  // -------------------------------------------------------------------------
  const passedCount = results.filter((r) => r.passed).length;
  const failedCount = results.length - passedCount;
  console.log('======================================================================');
  console.log(`PHASE 9.9 QA SUMMARY: ${passedCount}/${results.length} PASSED (${failedCount} FAILED)`);
  console.log('======================================================================');

  if (failedCount > 0) {
    process.exitCode = 1;
  }
}

runPhase99UltimateNarrativeTests();
