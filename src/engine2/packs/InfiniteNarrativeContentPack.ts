import {
  CausalFollowUpRule,
  NarrativeActionBlueprint,
  NarrativeCompilerIssue,
  NarrativeCompilerReport,
  NarrativeStoryletArchetype2,
  StoryArcTemplate2,
  StoryIntersectionPattern
} from '../types';
import {
  PERSONAL_STORY_ARCHETYPES_48,
  PersonalStoryArchetypeDef
} from './NpcBehaviorContentPack';
import {
  ACTION_BLUEPRINTS_80,
  CAUSAL_FOLLOWUP_RULES_100,
  NPC_PERSONAL_STORY_EXPANSION_12,
  PERSONAL_MAIN_STORY_THEMES_16,
  STORY_INTERSECTION_PATTERNS_30
} from './NarrativeBlueprintsAndRules';
import { STORY_ARC_TEMPLATES_36 } from './NarrativeArcLibrary';
import { STORYLET_ARCHETYPES_180 } from './NarrativeStoryletCatalog';

export {
  PERSONAL_MAIN_STORY_THEMES_16,
  ACTION_BLUEPRINTS_80,
  CAUSAL_FOLLOWUP_RULES_100,
  STORY_INTERSECTION_PATTERNS_30,
  NPC_PERSONAL_STORY_EXPANSION_12,
  STORY_ARC_TEMPLATES_36,
  STORYLET_ARCHETYPES_180
};

export const ALL_NPC_PERSONAL_STORY_TEMPLATES_60: PersonalStoryArchetypeDef[] = [
  ...PERSONAL_STORY_ARCHETYPES_48,
  ...NPC_PERSONAL_STORY_EXPANSION_12
];

export const VALID_OUTCOME_RESOLVER_IDS = new Set<string>([
  'resolve_info_query',
  'resolve_investigate',
  'resolve_study_assist',
  'resolve_mission_step',
  'resolve_assist_npc',
  'resolve_financial_support',
  'resolve_delayed_application',
  'resolve_family_support',
  'resolve_social_request',
  'resolve_negotiation',
  'resolve_world_diplomacy',
  'resolve_accept_commitment',
  'resolve_decline',
  'resolve_decline_refer',
  'resolve_defer',
  'resolve_withdraw',
  'resolve_change_plan',
  'resolve_training',
  'resolve_research_progress',
  'resolve_craft_work',
  'resolve_create_legacy_manual',
  'resolve_share_knowledge',
  'resolve_teach_heir',
  'resolve_recovery',
  'resolve_childhood_growth',
  'resolve_community_action',
  'resolve_business_step',
  'resolve_found_institution',
  'resolve_org_management',
  'resolve_mediation',
  'resolve_world_contribution',
  'resolve_observer_stance',
  'resolve_aftermath_action',
  'resolve_conflict_rebalance',
  'resolve_callback_bond'
]);

export const VALID_FOLLOWUP_HANDLER_IDS = new Set<string>([
  'handle_npc_skill_growth',
  'handle_exam_outcome',
  'handle_scholarship_result',
  'handle_job_offer_result',
  'handle_alternative_hire',
  'handle_mentor_evaluation',
  'handle_contract_audit',
  'handle_family_bond_shift',
  'handle_negotiation_reply',
  'handle_fact_verification',
  'handle_business_review',
  'handle_research_review',
  'handle_prototype_result',
  'handle_recovery_milestone',
  'handle_mediation_outcome',
  'handle_delegation_result',
  'handle_withdrawal_effect',
  'handle_deadline_reminder',
  'handle_community_standing',
  'handle_interest_growth',
  'handle_magic_progress',
  'handle_craft_reputation',
  'handle_guild_eval',
  'handle_world_policy_shift',
  'handle_institution_growth',
  'handle_mission_reputation',
  'handle_research_adoption',
  'handle_team_cohesion',
  'handle_career_advancement',
  'handle_memory_callback',
  'handle_npc_career_step',
  'handle_npc_project_impact',
  'handle_aftermath_progress',
  'handle_mastery_milestone',
  'handle_org_management',
  'handle_generational_teaching',
  'handle_legacy_preservation'
]);

const FORBIDDEN_GENERIC_CHOICE_PHRASES = [
  'ใช้ความสามารถพิเศษของคุณ',
  'ใช้สติปัญญาที่เหนือกว่า',
  'ใช้พลังที่ซ่อนอยู่'
];

export interface CustomNarrativePackPayload {
  packId: string;
  storylets?: NarrativeStoryletArchetype2[];
  storyArcs?: StoryArcTemplate2[];
  actionBlueprints?: NarrativeActionBlueprint[];
  followUpRules?: CausalFollowUpRule[];
  intersectionPatterns?: StoryIntersectionPattern[];
}

export class NarrativeContentRegistry2 {
  private static customPacks: Map<string, CustomNarrativePackPayload> = new Map();

  // Derived indexes are local to the content registry, never serialized in a save.
  private static lookup?: {
    blueprints: Map<string, NarrativeActionBlueprint>;
    stories: Map<string, NarrativeStoryletArchetype2>;
    followUps: Map<string, CausalFollowUpRule>;
    arcs: Map<string, StoryArcTemplate2>;
  };
  private static windows = new Map<string, {
    required: NarrativeStoryletArchetype2[];
    optional: NarrativeStoryletArchetype2[];
  }>();

  private static invalidate() {
    this.lookup = undefined;
    this.windows.clear();
  }

  private static indexes() {
    return this.lookup ??= {
      blueprints: new Map(this.getAllActionBlueprints().map(x => [x.blueprintId, x])),
      stories: new Map(this.getAllStorylets().map(x => [x.storyletId, x])),
      followUps: new Map(this.getAllFollowUpRules().map(x => [x.ruleId, x])),
      arcs: new Map(this.getAllStoryArcTemplates().map(x => [x.arcTemplateId, x]))
    };
  }

  // Cache one age year at a time. Exact month, facts, NPCs and resources are still
  // checked against the live world. Rotate only the optional pool on each attempt.
  public static getPopupWindow(world: 'isekai' | 'hunter', age: number, gate: boolean,
    cursor: number, limit: number) {
    const start = Math.floor(age / 12) * 12;
    const key = [world, start, gate].join('/');
    let pool = this.windows.get(key);
    if (!pool) {
      pool = { required: [], optional: [] };
      for (const item of this.indexes().stories.values()) {
        if (item.presentationPolicy.channel !== 'CHOICE_POPUP' ||
            (item.worldScope !== 'common' && item.worldScope !== world) ||
            (item.eraScope === 'pre_first_gate' && gate) ||
            (item.eraScope === 'post_first_gate' && !gate) ||
            item.ageScope.maxAgeMonths < start || item.ageScope.minAgeMonths > start + 11) continue;
        const policy = item.presentationPolicy;
        const urgent = policy.mandatory || ['P0_PENDING_REQUIRED', 'P1_MANDATORY_MILESTONE',
          'P2_DUE_CONSEQUENCE', 'P3_URGENT_PERSONAL'].includes(policy.priorityTier);
        (urgent ? pool.required : pool.optional).push(item);
      }
      if (this.windows.size >= 12) this.windows.clear();
      this.windows.set(key, pool);
    }
    const result = pool.required.slice();
    const size = pool.optional.length;
    const take = Math.min(size, Math.max(0, Math.floor(limit)));
    for (let i = 0; i < take; i++) result.push(pool.optional[(cursor + i) % size]);
    return { items: result, next: size ? (cursor + take) % size : 0 };
  }

  public static registerCustomNarrativePack(pack: CustomNarrativePackPayload): NarrativeCompilerReport {
    const merged = this.buildCandidateBundle(pack);
    const report = compileAndValidateNarrativeContent(merged);
    if (report.valid) {
      this.customPacks.set(pack.packId, pack);
      this.invalidate();
    }
    return report;
  }

  public static unregisterCustomNarrativePack(packId: string): void {
    if (this.customPacks.delete(packId)) this.invalidate();
  }

  public static getRegisteredCustomPackIds(): string[] {
    return Array.from(this.customPacks.keys());
  }

  public static getAllStorylets(): NarrativeStoryletArchetype2[] {
    const extra: NarrativeStoryletArchetype2[] = [];
    for (const p of this.customPacks.values()) {
      if (p.storylets) extra.push(...p.storylets);
    }
    return [...STORYLET_ARCHETYPES_180, ...extra];
  }

  public static getAllStoryArcTemplates(): StoryArcTemplate2[] {
    const extra: StoryArcTemplate2[] = [];
    for (const p of this.customPacks.values()) {
      if (p.storyArcs) extra.push(...p.storyArcs);
    }
    return [...STORY_ARC_TEMPLATES_36, ...extra];
  }

  public static getAllActionBlueprints(): NarrativeActionBlueprint[] {
    const extra: NarrativeActionBlueprint[] = [];
    for (const p of this.customPacks.values()) {
      if (p.actionBlueprints) extra.push(...p.actionBlueprints);
    }
    return [...ACTION_BLUEPRINTS_80, ...extra];
  }

  public static getAllFollowUpRules(): CausalFollowUpRule[] {
    const extra: CausalFollowUpRule[] = [];
    for (const p of this.customPacks.values()) {
      if (p.followUpRules) extra.push(...p.followUpRules);
    }
    return [...CAUSAL_FOLLOWUP_RULES_100, ...extra];
  }

  public static getAllIntersectionPatterns(): StoryIntersectionPattern[] {
    const extra: StoryIntersectionPattern[] = [];
    for (const p of this.customPacks.values()) {
      if (p.intersectionPatterns) extra.push(...p.intersectionPatterns);
    }
    return [...STORY_INTERSECTION_PATTERNS_30, ...extra];
  }

  public static getBlueprintById(id: string): NarrativeActionBlueprint | undefined {
    return this.indexes().blueprints.get(id);
  }

  public static getStoryletById(id: string): NarrativeStoryletArchetype2 | undefined {
    return this.indexes().stories.get(id);
  }

  public static getFollowUpRuleById(id: string): CausalFollowUpRule | undefined {
    return this.indexes().followUps.get(id);
  }

  public static getStoryArcTemplateById(id: string): StoryArcTemplate2 | undefined {
    return this.indexes().arcs.get(id);
  }

  private static buildCandidateBundle(pack: CustomNarrativePackPayload): NarrativeContentBundle {
    return {
      storylets: [...this.getAllStorylets(), ...(pack.storylets || [])],
      storyArcs: [...this.getAllStoryArcTemplates(), ...(pack.storyArcs || [])],
      actionBlueprints: [...this.getAllActionBlueprints(), ...(pack.actionBlueprints || [])],
      followUpRules: [...this.getAllFollowUpRules(), ...(pack.followUpRules || [])],
      npcPersonalStories: ALL_NPC_PERSONAL_STORY_TEMPLATES_60,
      intersectionPatterns: [...this.getAllIntersectionPatterns(), ...(pack.intersectionPatterns || [])]
    };
  }
}

export interface NarrativeContentBundle {
  storylets: NarrativeStoryletArchetype2[];
  storyArcs: StoryArcTemplate2[];
  actionBlueprints: NarrativeActionBlueprint[];
  followUpRules: CausalFollowUpRule[];
  npcPersonalStories: PersonalStoryArchetypeDef[];
  intersectionPatterns: StoryIntersectionPattern[];
}

/**
 * Narrative Content Compiler & Validator (Section 39)
 * Validates all 14 contract rules before enabling content.
 */
export function compileAndValidateNarrativeContent(
  bundle?: Partial<NarrativeContentBundle>
): NarrativeCompilerReport {
  const storylets = bundle?.storylets ?? NarrativeContentRegistry2.getAllStorylets();
  const storyArcs = bundle?.storyArcs ?? NarrativeContentRegistry2.getAllStoryArcTemplates();
  const actionBlueprints = bundle?.actionBlueprints ?? NarrativeContentRegistry2.getAllActionBlueprints();
  const followUpRules = bundle?.followUpRules ?? NarrativeContentRegistry2.getAllFollowUpRules();
  const npcPersonalStories = bundle?.npcPersonalStories ?? ALL_NPC_PERSONAL_STORY_TEMPLATES_60;
  const intersectionPatterns =
    bundle?.intersectionPatterns ?? NarrativeContentRegistry2.getAllIntersectionPatterns();

  const errors: NarrativeCompilerIssue[] = [];
  const warnings: NarrativeCompilerIssue[] = [];

  const validWorlds = new Set(['common', 'isekai', 'hunter']);
  const validEras = new Set(['any', 'pre_first_gate', 'post_first_gate']);
  const validKnowledgeKeys = new Set([
    'observable_by_player',
    'public_record',
    'reported_by_npc',
    'org_member_access',
    'household_access'
  ]);

  // 1. Validate Action Blueprints
  const blueprintMap = new Map<string, NarrativeActionBlueprint>();
  for (const bp of actionBlueprints) {
    if (!bp.blueprintId || blueprintMap.has(bp.blueprintId)) {
      errors.push({ severity: 'ERROR', code: 'DUPLICATE_BLUEPRINT_ID', targetId: bp.blueprintId || 'unknown', message: `Duplicate or empty blueprintId: ${bp.blueprintId}` });
    } else {
      blueprintMap.set(bp.blueprintId, bp);
    }
    if (!VALID_OUTCOME_RESOLVER_IDS.has(bp.outcomeResolverId)) {
      errors.push({ severity: 'ERROR', code: 'INVALID_ACTION_HANDLER', targetId: bp.blueprintId, message: `Unknown outcomeResolverId: ${bp.outcomeResolverId}` });
    }
    if (!bp.labelTh || bp.labelTh.trim().length < 4 || !bp.descriptionTh || bp.descriptionTh.trim().length < 4) {
      errors.push({ severity: 'ERROR', code: 'LOCALIZATION_ERROR', targetId: bp.blueprintId, message: 'Blueprint missing Thai localization text' });
    }
    for (const phrase of FORBIDDEN_GENERIC_CHOICE_PHRASES) {
      if (bp.labelTh.includes(phrase) || bp.descriptionTh.includes(phrase)) {
        errors.push({ severity: 'ERROR', code: 'FORBIDDEN_GENERIC_CHOICE', targetId: bp.blueprintId, message: `Generic special choice banned: ${phrase}` });
      }
    }
    if ((bp.resourceCost.money ?? 0) < 0 || (bp.resourceCost.hp ?? 0) < 0) {
      errors.push({ severity: 'ERROR', code: 'INVALID_RESOURCE_REFERENCE', targetId: bp.blueprintId, message: 'Negative resource cost in blueprint' });
    }
    if (!bp.allowedOutcomes || bp.allowedOutcomes.length === 0) {
      errors.push({ severity: 'ERROR', code: 'MISSING_OUTCOME_CONTRACT', targetId: bp.blueprintId, message: 'Blueprint must declare allowedOutcomes' });
    }
  }

  // 2. Validate Follow-up Rules & Detect Recursive Cycles (DFS)
  const followUpMap = new Map<string, CausalFollowUpRule>();
  for (const fu of followUpRules) {
    if (!fu.ruleId || followUpMap.has(fu.ruleId)) {
      errors.push({ severity: 'ERROR', code: 'DUPLICATE_FOLLOWUP_ID', targetId: fu.ruleId || 'unknown', message: `Duplicate followUp ruleId: ${fu.ruleId}` });
    } else {
      followUpMap.set(fu.ruleId, fu);
    }
    if (!validWorlds.has(fu.worldScope)) {
      errors.push({ severity: 'ERROR', code: 'INVALID_WORLD_SCOPE', targetId: fu.ruleId, message: `Invalid worldScope: ${fu.worldScope}` });
    }
    if (!VALID_FOLLOWUP_HANDLER_IDS.has(fu.resolutionHandlerId)) {
      errors.push({ severity: 'ERROR', code: 'INVALID_ACTION_HANDLER', targetId: fu.ruleId, message: `Invalid follow-up handler: ${fu.resolutionHandlerId}` });
    }
    if (fu.minDelayMonths < 0 || fu.maxDelayMonths < fu.minDelayMonths) {
      errors.push({ severity: 'ERROR', code: 'INVALID_DELAY_RANGE', targetId: fu.ruleId, message: 'Invalid follow-up delay bounds' });
    }
    if (!fu.descriptionTh || fu.descriptionTh.trim().length < 4) {
      errors.push({ severity: 'ERROR', code: 'LOCALIZATION_ERROR', targetId: fu.ruleId, message: 'Follow-up missing Thai description' });
    }
  }

  const visitState = new Map<string, 'VISITING' | 'VISITED'>();
  const dfsCycleCheck = (ruleId: string, stack: string[]): void => {
    const st = visitState.get(ruleId);
    if (st === 'VISITING') {
      errors.push({ severity: 'ERROR', code: 'RECURSIVE_FOLLOWUP_LOOP', targetId: ruleId, message: `Recursive follow-up cycle detected: ${[...stack, ruleId].join(' -> ')}` });
      return;
    }
    if (st === 'VISITED') return;
    visitState.set(ruleId, 'VISITING');
    const rule = followUpMap.get(ruleId);
    if (rule?.nextRuleIds) {
      for (const nextId of rule.nextRuleIds) {
        if (!followUpMap.has(nextId)) {
          errors.push({ severity: 'ERROR', code: 'MISSING_FOLLOWUP_REF', targetId: ruleId, message: `Missing nextRuleId: ${nextId}` });
        } else {
          dfsCycleCheck(nextId, [...stack, ruleId]);
        }
      }
    }
    visitState.set(ruleId, 'VISITED');
  };
  for (const r of followUpRules) {
    dfsCycleCheck(r.ruleId, []);
  }

  // 3. Validate Story Arc Templates (Reachability BFS + Termination + Branches)
  const arcMap = new Map<string, StoryArcTemplate2>();
  for (const arc of storyArcs) {
    if (!arc.arcTemplateId || arcMap.has(arc.arcTemplateId)) {
      errors.push({ severity: 'ERROR', code: 'DUPLICATE_ARC_ID', targetId: arc.arcTemplateId || 'unknown', message: `Duplicate arcTemplateId: ${arc.arcTemplateId}` });
    } else {
      arcMap.set(arc.arcTemplateId, arc);
    }
    if (!validWorlds.has(arc.worldScope)) {
      errors.push({ severity: 'ERROR', code: 'INVALID_WORLD_SCOPE', targetId: arc.arcTemplateId, message: `Invalid arc worldScope: ${arc.worldScope}` });
    }
    if (arc.minAgeMonths < 0 || arc.maxAgeMonths < arc.minAgeMonths) {
      errors.push({ severity: 'ERROR', code: 'INVALID_AGE_RANGE', targetId: arc.arcTemplateId, message: 'Invalid arc age range' });
    }
    if (!arc.terminationConditions || arc.terminationConditions.length === 0) {
      errors.push({ severity: 'ERROR', code: 'MISSING_TERMINATION_CONDITION', targetId: arc.arcTemplateId, message: 'Arc missing terminationConditions' });
    }
    if (!arc.states || arc.states.length < 2) {
      errors.push({ severity: 'ERROR', code: 'IMPOSSIBLE_BRANCH', targetId: arc.arcTemplateId, message: 'Arc must define at least 2 states' });
      continue;
    }
    const stateIds = new Set(arc.states.map((s) => s.stateId));
    const hasTerminal = arc.states.some((s) => s.isTerminal);
    if (!hasTerminal) {
      errors.push({ severity: 'ERROR', code: 'MISSING_TERMINATION_CONDITION', targetId: arc.arcTemplateId, message: 'Arc has no terminal state' });
    }
    // Reachability BFS from initial state[0]
    const visited = new Set<string>([arc.states[0].stateId]);
    const queue: string[] = [arc.states[0].stateId];
    while (queue.length > 0) {
      const currId = queue.shift()!;
      const curr = arc.states.find((s) => s.stateId === currId);
      if (!curr) continue;
      for (const tr of curr.allowedTransitions) {
        if (!stateIds.has(tr.toStateId)) {
          errors.push({ severity: 'ERROR', code: 'IMPOSSIBLE_BRANCH', targetId: arc.arcTemplateId, message: `Transition target ${tr.toStateId} does not exist` });
        } else if (!visited.has(tr.toStateId)) {
          visited.add(tr.toStateId);
          queue.push(tr.toStateId);
        }
      }
    }
    for (const s of arc.states) {
      if (!visited.has(s.stateId)) {
        errors.push({ severity: 'ERROR', code: 'UNREACHABLE_STORY_STATE', targetId: arc.arcTemplateId, message: `Unreachable state: ${s.stateId}` });
      }
      if (!s.isTerminal && s.allowedTransitions.length === 0) {
        errors.push({ severity: 'ERROR', code: 'MISSING_TERMINATION_CONDITION', targetId: arc.arcTemplateId, message: `Non-terminal dead-end state: ${s.stateId}` });
      }
    }
  }

  // 4. Validate Storylet Archetypes (All 14 Rules)
  const storyletIdSet = new Set<string>();
  const semanticFamilySet = new Set<string>();
  for (const st of storylets) {
    if (!st.storyletId || storyletIdSet.has(st.storyletId)) {
      errors.push({ severity: 'ERROR', code: 'DUPLICATE_STORYLET_ID', targetId: st.storyletId || 'unknown', message: `Duplicate storyletId: ${st.storyletId}` });
    } else {
      storyletIdSet.add(st.storyletId);
    }
    if (!st.semanticFamilyId || semanticFamilySet.has(st.semanticFamilyId)) {
      errors.push({ severity: 'ERROR', code: 'SEMANTIC_DUPLICATE', targetId: st.storyletId, message: `Duplicate semanticFamilyId: ${st.semanticFamilyId}` });
    } else {
      semanticFamilySet.add(st.semanticFamilyId);
    }
    if (!validWorlds.has(st.worldScope)) {
      errors.push({ severity: 'ERROR', code: 'INVALID_WORLD_SCOPE', targetId: st.storyletId, message: `Invalid worldScope: ${st.worldScope}` });
    }
    if (!validEras.has(st.eraScope)) {
      errors.push({ severity: 'ERROR', code: 'INVALID_WORLD_SCOPE', targetId: st.storyletId, message: `Invalid eraScope: ${st.eraScope}` });
    }
    if (st.worldScope === 'hunter' && st.eraScope === 'pre_first_gate' && st.requiredFacts.includes('first_gate_opened')) {
      errors.push({ severity: 'ERROR', code: 'IMPOSSIBLE_BRANCH', targetId: st.storyletId, message: 'Pre-First-Gate storylet cannot require first_gate_opened' });
    }
    if (!st.actorRoles || st.actorRoles.length === 0) {
      errors.push({ severity: 'ERROR', code: 'MISSING_ACTOR_ROLES', targetId: st.storyletId, message: 'Storylet must declare actorRoles' });
    }
    if (
      !st.ageScope ||
      st.ageScope.minAgeMonths < 0 ||
      st.ageScope.maxAgeMonths < st.ageScope.minAgeMonths ||
      st.ageScope.maxAgeMonths > 1440
    ) {
      errors.push({ severity: 'ERROR', code: 'INVALID_AGE_RANGE', targetId: st.storyletId, message: `Invalid ageScope on ${st.storyletId}` });
    }
    if (st.ageScope.minAgeMonths < 144 && (st.requiredFacts.includes('isekai_awakened') || st.requiredFacts.includes('hunter_awakened'))) {
      errors.push({ severity: 'ERROR', code: 'INVALID_AGE_RANGE', targetId: st.storyletId, message: 'Pre-Age-12 storylet cannot require awakened power' });
    }
    for (const kr of st.knowledgeRequirements) {
      if (!validKnowledgeKeys.has(kr)) {
        errors.push({ severity: 'ERROR', code: 'INVALID_KNOWLEDGE_REQUIREMENT', targetId: st.storyletId, message: `Invalid knowledge requirement: ${kr}` });
      }
    }
    if (!st.actionBlueprintIds || st.actionBlueprintIds.length === 0) {
      errors.push({ severity: 'ERROR', code: 'IMPOSSIBLE_BRANCH', targetId: st.storyletId, message: 'Storylet has no actionBlueprintIds' });
    } else {
      for (const bpId of st.actionBlueprintIds) {
        if (!blueprintMap.has(bpId)) {
          errors.push({ severity: 'ERROR', code: 'INVALID_ACTION_HANDLER', targetId: st.storyletId, message: `Missing blueprint reference: ${bpId}` });
        }
      }
    }
    if (!st.outcomeContract || !st.outcomeContract.producesCausalRecord || st.outcomeContract.allowedOutcomes.length === 0) {
      errors.push({ severity: 'ERROR', code: 'MISSING_OUTCOME_CONTRACT', targetId: st.storyletId, message: 'Storylet missing valid outcomeContract' });
    }
    for (const fuId of st.followUpRuleIds) {
      if (!followUpMap.has(fuId)) {
        errors.push({ severity: 'ERROR', code: 'MISSING_FOLLOWUP_REF', targetId: st.storyletId, message: `Missing followUpRuleId: ${fuId}` });
      }
    }
    if (st.arcTemplateId && !arcMap.has(st.arcTemplateId)) {
      errors.push({ severity: 'ERROR', code: 'IMPOSSIBLE_BRANCH', targetId: st.storyletId, message: `Missing arcTemplateId: ${st.arcTemplateId}` });
    }
    if (!st.titleTemplateTh || !st.narrativeTemplateTh || st.titleTemplateTh.includes('TODO') || st.narrativeTemplateTh.includes('undefined')) {
      errors.push({ severity: 'ERROR', code: 'LOCALIZATION_ERROR', targetId: st.storyletId, message: 'Invalid or placeholder Thai localization' });
    }
  }

  // 5. Validate Intersection Patterns & NPC Personal Stories
  const intxSet = new Set<string>();
  for (const pat of intersectionPatterns) {
    if (!pat.patternId || intxSet.has(pat.patternId)) {
      errors.push({ severity: 'ERROR', code: 'DUPLICATE_INTERSECTION_ID', targetId: pat.patternId || 'unknown', message: `Duplicate patternId: ${pat.patternId}` });
    } else {
      intxSet.add(pat.patternId);
    }
    for (const bpId of pat.resolutionBlueprintIds) {
      if (!blueprintMap.has(bpId)) {
        errors.push({ severity: 'ERROR', code: 'INVALID_ACTION_HANDLER', targetId: pat.patternId, message: `Missing intersection blueprint: ${bpId}` });
      }
    }
  }

  const npcStorySet = new Set<string>();
  for (const ns of npcPersonalStories) {
    if (!ns.id || npcStorySet.has(ns.id)) {
      errors.push({ severity: 'ERROR', code: 'DUPLICATE_NPC_STORY_ID', targetId: ns.id || 'unknown', message: `Duplicate NPC story id: ${ns.id}` });
    } else {
      npcStorySet.add(ns.id);
    }
  }

  return {
    valid: errors.length === 0,
    counts: {
      storyletsTotal: storylets.length,
      storyletsCommon: storylets.filter((s) => s.worldScope === 'common').length,
      storyletsIsekai: storylets.filter((s) => s.worldScope === 'isekai').length,
      storyletsHunter: storylets.filter((s) => s.worldScope === 'hunter').length,
      storyArcsTotal: storyArcs.length,
      storyArcsCommon: storyArcs.filter((a) => a.worldScope === 'common').length,
      storyArcsIsekai: storyArcs.filter((a) => a.worldScope === 'isekai').length,
      storyArcsHunter: storyArcs.filter((a) => a.worldScope === 'hunter').length,
      actionBlueprints: actionBlueprints.length,
      followUpRules: followUpRules.length,
      npcPersonalStoryTemplates: npcPersonalStories.length,
      intersectionPatterns: intersectionPatterns.length
    },
    errors,
    warnings
  };
}
