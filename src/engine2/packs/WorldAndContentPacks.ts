import { GameEventDefinition, GameState, WorldType } from '../../types/game';
import {
  ContentPackDefinition,
  ContentValidationIssue,
  ContentValidationSummary,
  WorldPackDefinition,
  WorldRuleProvider
} from '../types';
import { DEFAULT_RESOURCES_2, MultiScaleWorldEngine2 } from '../world/MultiScaleWorldEngine2';
import { GameDirector2 } from '../narrative/GameDirector2';

// =========================================================================
// WORLD RULE PROVIDERS & BUILT-IN WORLD PACKS (Section 37)
// =========================================================================
const ISEKAI_WORLD_RULES: WorldRuleProvider = {
  worldType: 'isekai',
  packId: 'world_pack_isekai_v2',
  version: '2.0.0',
  age12MilestoneEventId: 'isekai_milestone_age12',
  age15MilestoneEventId: 'isekai_milestone_age15',
  usesFirstGateTimeline: false,
  firstGateWorldMonth: null,
  allowsPreAge12Supernatural: false,
  defaultSettlements: [
    { locationId: 'loc_solaris', nameTh: 'นครหลวงโซลาริส', regionKey: 'solaris', safetyRating: 82, services: ['temple', 'academy', 'market', 'guild'] },
    { locationId: 'loc_valeria', nameTh: 'ป้อมปราการวาเลเรีย', regionKey: 'valeria', safetyRating: 68, services: ['barracks', 'market', 'forge'] },
    { locationId: 'loc_sylvan', nameTh: 'นครพฤกษาซิลแวน', regionKey: 'sylvan', safetyRating: 78, services: ['herb_hall', 'academy', 'market'] }
  ],
  evaluateAge12Eligibility: (state: GameState) => ({
    eligible: state.character.ageMonths >= 144 && !state.character.blessingEvaluated,
    reason:
      state.character.ageMonths >= 144
        ? 'ครบเกณฑ์อายุ 12 ปีสำหรับพิธีรับพรที่วิหาร'
        : 'ยังไม่ครบอายุ 12 ปีบริบูรณ์'
  }),
  validateWorldSpecificEvent: (state: GameState, ev: GameEventDefinition) => {
    if (ev.world !== 'common' && ev.world !== 'isekai') {
      return { valid: false, reason: 'WORLD_SCOPE_MISMATCH' };
    }
    if (state.character.ageMonths < 144 && (ev.category === 'awakening' || ev.category === 'dungeon')) {
      return { valid: false, reason: 'ISEKAI_NO_PRE_AGE12_BLESSING_OR_DUNGEON' };
    }
    return { valid: true };
  }
};

const HUNTER_WORLD_RULES: WorldRuleProvider = {
  worldType: 'hunter',
  packId: 'world_pack_hunter_v2',
  version: '2.0.0',
  age12MilestoneEventId: 'hunter_milestone_age12',
  age15MilestoneEventId: 'hunter_milestone_age15',
  usesFirstGateTimeline: true,
  firstGateWorldMonth: 144,
  allowsPreAge12Supernatural: false,
  defaultSettlements: [
    { locationId: 'loc_neobkk', nameTh: 'มหานครนีโอ-แบงค็อก', regionKey: 'neobkk', safetyRating: 80, services: ['association', 'university', 'market', 'hospital'] },
    { locationId: 'loc_eastbay', nameTh: 'เขตท่าเรือบูรพา', regionKey: 'eastbay', safetyRating: 72, services: ['port', 'industry', 'market'] },
    { locationId: 'loc_northhigh', nameTh: 'นิคมวิจัยภาคเหนือ', regionKey: 'northhigh', safetyRating: 84, services: ['research_center', 'university', 'market'] }
  ],
  evaluateAge12Eligibility: (state: GameState) => ({
    eligible:
      state.character.ageMonths >= 144 &&
      !state.character.awakeningEvaluated &&
      (state.world.firstGateOpened || state.tick >= 144),
    reason:
      state.character.ageMonths >= 144
        ? 'ครบเกณฑ์อายุ 12 ปีสำหรับการประเมินการตื่นพลังฮันเตอร์'
        : 'ยังไม่ครบอายุ 12 ปีบริบูรณ์'
  }),
  validateWorldSpecificEvent: (state: GameState, ev: GameEventDefinition) => {
    if (ev.world !== 'common' && ev.world !== 'hunter') {
      return { valid: false, reason: 'WORLD_SCOPE_MISMATCH' };
    }
    if (!state.world.firstGateOpened && ev.requirements?.requiresAfterFirstGate) {
      return { valid: false, reason: 'HUNTER_PRE_FIRST_GATE_VIOLATION' };
    }
    if (state.world.firstGateOpened && ev.requirements?.requiresBeforeFirstGate) {
      return { valid: false, reason: 'HUNTER_POST_FIRST_GATE_VIOLATION' };
    }
    if (state.character.ageMonths < 144 && (ev.category === 'awakening' || ev.category === 'dungeon')) {
      return { valid: false, reason: 'HUNTER_NO_PRE_AGE12_AWAKENING_OR_GATE' };
    }
    return { valid: true };
  }
};

export const ISEKAI_WORLD_PACK: WorldPackDefinition = {
  id: 'world_pack_isekai_v2',
  worldType: 'isekai',
  version: '2.0.0',
  localization: {
    nameTh: 'โลกต่างมิติแฟนตาซี (Isekai)',
    eraInitialTh: 'ศักราชศิลาดาราที่ 412',
    currencyTh: 'เหรียญทอง'
  },
  worldRules: ISEKAI_WORLD_RULES,
  cultures: ['eldora_royal', 'valerian_north', 'sylvan_elven', 'dwarven_forge', 'beastkin_plains'],
  species: ['มนุษย์', 'เอลฟ์', 'คนแคระ', 'เผ่าสมิง'],
  careers: ['adventurer', 'mage', 'knight', 'merchant', 'scholar', 'alchemist'],
  resources: Object.values(DEFAULT_RESOURCES_2).filter((r) => r.worldTypes.includes('isekai')),
  organizationTypes: ['guild', 'kingdom', 'academy', 'merchant', 'magic_school'],
  powerSystems: ['divine_blessing', 'mana_affinity', 'custom_technique'],
  milestones: ['isekai_milestone_age12', 'isekai_milestone_age15'],
  storyDefinitions: ['main_story_isekai_crystal_crown'],
  presentationTheme: 'theme-isekai'
};

export const HUNTER_WORLD_PACK: WorldPackDefinition = {
  id: 'world_pack_hunter_v2',
  worldType: 'hunter',
  version: '2.0.0',
  localization: {
    nameTh: 'โลกยุคเกตและฮันเตอร์ (Hunter)',
    eraInitialTh: 'ยุคสมัยใหม่ (ก่อนอุบัติการณ์เกต)',
    currencyTh: 'เครดิต'
  },
  worldRules: HUNTER_WORLD_RULES,
  cultures: ['thai_modern', 'east_asian_modern', 'western_modern'],
  species: ['มนุษย์ยุคใหม่'],
  careers: ['student', 'engineer', 'researcher', 'doctor', 'hunter_rookie', 'guild_analyst'],
  resources: Object.values(DEFAULT_RESOURCES_2).filter((r) => r.worldTypes.includes('hunter')),
  organizationTypes: ['guild', 'association', 'company', 'research_institute', 'government'],
  powerSystems: ['hunter_awakening', 'ether_class', 'custom_technique'],
  milestones: ['hunter_milestone_age12', 'hunter_milestone_age15'],
  storyDefinitions: ['main_story_hunter_rift_era'],
  presentationTheme: 'theme-hunter'
};

/**
 * World Pack Registry, Versioned Content Pack Registry, Content Compiler Validator
 * & Developer Authoring Tools (Phase 11 Sections 37-40 & 49).
 */
export class WorldAndContentPackRegistry {
  private static worldPacks: Record<string, WorldPackDefinition> = {
    [ISEKAI_WORLD_PACK.id]: ISEKAI_WORLD_PACK,
    [HUNTER_WORLD_PACK.id]: HUNTER_WORLD_PACK
  };

  private static loadedContentPacks: Record<string, ContentPackDefinition> = {};
  private static registeredCareers: Record<string, { id: string; nameTh: string; minAgeYears: number; baseSalary: number }> = {};
  private static registeredOrgTypes: Record<string, { typeId: string; nameTh: string; governanceModel: string; ownershipGrantsManagement: boolean }> = {};
  private static registeredCultures: Record<string, { cultureId: string; nameTh: string; worldScope: WorldType; givenNamesMale: string[]; givenNamesFemale: string[]; familyNames: string[] }> = {};
  private static registeredRegions: Record<string, { locationId: string; nameTh: string; regionKey: string; safetyRating: number; services: string[] }> = {};
  private static registeredPackEvents: Record<string, GameEventDefinition> = {};

  public static getWorldPackByType(worldType: WorldType): WorldPackDefinition {
    const found = Object.values(this.worldPacks).find((p) => p.worldType === worldType);
    return found || ISEKAI_WORLD_PACK;
  }

  public static registerWorldPack(pack: WorldPackDefinition): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    if (!pack.id || !pack.version) errors.push('MISSING_PACK_ID_OR_VERSION');
    if (!pack.localization?.nameTh) errors.push('MISSING_THAI_LOCALIZATION');
    if (!pack.worldRules) errors.push('MISSING_WORLD_RULES_PROVIDER');
    if (errors.length > 0) return { valid: false, errors };
    this.worldPacks[pack.id] = pack;
    return { valid: true, errors: [] };
  }

  public static getAllWorldPacks(): WorldPackDefinition[] {
    return Object.values(this.worldPacks);
  }

  /**
   * Strict Data Validation & Content Compiler (Section 40):
   * Rejects duplicate IDs, invalid age ranges, missing localization, unsafe script strings,
   * impossible choices, unbounded self-loop follow-ups, and invalid cultural profiles.
   */
  public static validateContentPack(pack: ContentPackDefinition): ContentValidationSummary {
    const errors: ContentValidationIssue[] = [];
    const warnings: ContentValidationIssue[] = [];
    let checkedItems = 0;

    if (!pack.packId || !pack.schemaVersion || !pack.contentVersion) {
      errors.push({
        severity: 'ERROR',
        code: 'INVALID_PACK_HEADER',
        targetId: pack.packId || 'unknown',
        message: 'Content pack requires packId, schemaVersion, and contentVersion'
      });
    }
    if (!pack.localization?.titleTh || pack.localization.titleTh.trim().length === 0) {
      errors.push({
        severity: 'ERROR',
        code: 'MISSING_LOCALIZATION',
        targetId: pack.packId || 'unknown',
        message: 'Missing Thai localization titleTh'
      });
    }
    if (pack.worldScope !== 'common' && pack.worldScope !== 'isekai' && pack.worldScope !== 'hunter') {
      errors.push({
        severity: 'ERROR',
        code: 'INVALID_WORLD_SCOPE',
        targetId: pack.packId,
        message: `Unsupported worldScope: ${String(pack.worldScope)}`
      });
    }

    const seenIds = new Set<string>();
    const checkUnique = (id: string, kind: string) => {
      if (!id || id.trim().length === 0) {
        errors.push({ severity: 'ERROR', code: 'EMPTY_ID', targetId: kind, message: `Empty ${kind} ID` });
        return;
      }
      if (seenIds.has(id)) {
        errors.push({ severity: 'ERROR', code: 'DUPLICATE_ID', targetId: id, message: `Duplicate ID in pack: ${id}` });
      }
      seenIds.add(id);
    };

    for (const c of pack.careers || []) {
      checkedItems += 1;
      checkUnique(c.id, 'career');
      if (!c.nameTh) {
        errors.push({ severity: 'ERROR', code: 'MISSING_LOCALIZATION', targetId: c.id, message: 'Career missing nameTh' });
      }
      if (c.minAgeYears < 12 || c.baseSalary < 0) {
        errors.push({ severity: 'ERROR', code: 'INVALID_CAREER_RULE', targetId: c.id, message: 'Career age or salary out of bounds' });
      }
    }

    for (const org of pack.organizationTypes || []) {
      checkedItems += 1;
      checkUnique(org.typeId, 'organizationType');
      if (!org.nameTh) {
        errors.push({ severity: 'ERROR', code: 'MISSING_LOCALIZATION', targetId: org.typeId, message: 'Org type missing nameTh' });
      }
    }

    for (const sc of pack.skillComponents || []) {
      checkedItems += 1;
      checkUnique(sc.componentId, 'skillComponent');
      const v = MultiScaleWorldEngine2.validateSkillComponentComposition([sc]);
      if (v.errors.some((e) => e.startsWith('FORBIDDEN_EXECUTABLE_TEXT'))) {
        errors.push({
          severity: 'ERROR',
          code: 'FORBIDDEN_SCRIPT_IN_COMPONENT',
          targetId: sc.componentId,
          message: 'Skill components cannot contain executable script text'
        });
      }
      if (sc.maxStackCount <= 0 || sc.maxStackCount > 5) {
        errors.push({
          severity: 'ERROR',
          code: 'UNSAFE_STACK_LIMIT',
          targetId: sc.componentId,
          message: 'maxStackCount must be between 1 and 5'
        });
      }
    }

    for (const res of pack.resources || []) {
      checkedItems += 1;
      checkUnique(res.id, 'resource');
      if (res.basePrice <= 0) {
        errors.push({ severity: 'ERROR', code: 'INVALID_RESOURCE_PRICE', targetId: res.id, message: 'Resource basePrice must be > 0' });
      }
    }

    for (const reg of pack.regions || []) {
      checkedItems += 1;
      checkUnique(reg.locationId, 'region');
      if (!reg.nameTh || reg.safetyRating < 0 || reg.safetyRating > 100) {
        errors.push({ severity: 'ERROR', code: 'INVALID_REGION', targetId: reg.locationId, message: 'Region missing nameTh or invalid safetyRating' });
      }
    }

    for (const stl of pack.storylets || []) {
      checkedItems += 1;
      checkUnique(stl.scenarioId, 'storylet');
      if (stl.minAgeMonths < 0 || stl.maxAgeMonths < stl.minAgeMonths) {
        errors.push({ severity: 'ERROR', code: 'INVALID_AGE_RANGE', targetId: stl.scenarioId, message: 'Invalid storylet age range' });
      }
      if (!stl.availableActionIntents || stl.availableActionIntents.length === 0) {
        errors.push({ severity: 'ERROR', code: 'IMPOSSIBLE_CHOICES', targetId: stl.scenarioId, message: 'Storylet has no valid action intents' });
      }
      if (!stl.titleTemplateTh || !stl.descriptionTemplateTh) {
        errors.push({ severity: 'ERROR', code: 'MISSING_LOCALIZATION', targetId: stl.scenarioId, message: 'Storylet missing Thai templates' });
      }
    }

    for (const cul of pack.cultureProfiles || []) {
      checkedItems += 1;
      checkUnique(cul.cultureId, 'culture');
      if (
        cul.givenNamesMale.length === 0 ||
        cul.givenNamesFemale.length === 0 ||
        cul.familyNames.length === 0
      ) {
        errors.push({
          severity: 'ERROR',
          code: 'INVALID_CULTURAL_NAMING',
          targetId: cul.cultureId,
          message: 'Culture naming profile must include male, female, and family name pools'
        });
      }
    }

    for (const ev of pack.events || []) {
      checkedItems += 1;
      checkUnique(ev.id, 'event');
      if (
        ev.requirements?.minAgeYears !== undefined &&
        ev.requirements?.maxAgeYears !== undefined &&
        ev.requirements.maxAgeYears < ev.requirements.minAgeYears
      ) {
        errors.push({ severity: 'ERROR', code: 'INVALID_AGE_RANGE', targetId: ev.id, message: 'Event maxAgeYears < minAgeYears' });
      }
      if (!ev.choices || ev.choices.length === 0) {
        errors.push({ severity: 'ERROR', code: 'IMPOSSIBLE_CHOICES', targetId: ev.id, message: 'Event has zero choices' });
      }
      // Detect unbounded self-loop follow-ups
      for (const ch of ev.choices || []) {
        const scheduled = ch.successOutcome?.scheduleConsequence;
        if (scheduled && scheduled.forcedEventId === ev.id) {
          errors.push({
            severity: 'ERROR',
            code: 'UNBOUNDED_FOLLOWUP_LOOP',
            targetId: ev.id,
            message: `Event ${ev.id} schedules itself as a forced follow-up`
          });
        }
      }
    }

    return {
      valid: errors.length === 0,
      packId: pack.packId,
      checkedItems,
      errors,
      warnings
    };
  }

  /**
   * Registers a versioned Content Pack into Engine 2.0 registries WITHOUT touching Core Kernel code.
   * Rejects any pack that fails schema validation.
   */
  public static registerContentPack(pack: ContentPackDefinition): ContentValidationSummary {
    const validation = this.validateContentPack(pack);
    if (!validation.valid) {
      return validation;
    }

    this.loadedContentPacks[pack.packId] = pack;

    for (const c of pack.careers || []) this.registeredCareers[c.id] = c;
    for (const o of pack.organizationTypes || []) this.registeredOrgTypes[o.typeId] = o;
    for (const sc of pack.skillComponents || []) MultiScaleWorldEngine2.registerSkillComponent(sc);
    for (const res of pack.resources || []) MultiScaleWorldEngine2.registerResource(res);
    for (const reg of pack.regions || []) this.registeredRegions[reg.locationId] = reg;
    for (const stl of pack.storylets || []) GameDirector2.registerStorylet(stl);
    for (const cul of pack.cultureProfiles || []) this.registeredCultures[cul.cultureId] = cul;
    for (const ev of pack.events || []) this.registeredPackEvents[ev.id] = ev;

    return validation;
  }

  public static unregisterContentPack(packId: string): void {
    const pack = this.loadedContentPacks[packId];
    if (!pack) return;
    delete this.loadedContentPacks[packId];
    for (const c of pack.careers || []) delete this.registeredCareers[c.id];
    for (const o of pack.organizationTypes || []) delete this.registeredOrgTypes[o.typeId];
    for (const reg of pack.regions || []) delete this.registeredRegions[reg.locationId];
    for (const cul of pack.cultureProfiles || []) delete this.registeredCultures[cul.cultureId];
    for (const ev of pack.events || []) delete this.registeredPackEvents[ev.id];
  }

  public static getLoadedContentPackIds(): string[] {
    return Object.keys(this.loadedContentPacks);
  }

  public static getRegisteredContentSummary() {
    return {
      worldPacks: Object.keys(this.worldPacks),
      contentPacks: Object.keys(this.loadedContentPacks),
      customCareers: Object.keys(this.registeredCareers),
      customOrgTypes: Object.keys(this.registeredOrgTypes),
      customRegions: Object.keys(this.registeredRegions),
      customCultures: Object.keys(this.registeredCultures),
      customEvents: Object.keys(this.registeredPackEvents)
    };
  }

  /**
   * Developer Content Authoring & Eligibility Inspector (Section 39):
   * Read-only inspection tool — clones context state so it NEVER mutates any real player save.
   */
  public static inspectEligibilityForContext(
    readOnlyState: GameState,
    eventsToInspect: GameEventDefinition[]
  ): Array<{
    eventId: string;
    title: string;
    eligible: boolean;
    reason: string;
  }> {
    const worldPack = this.getWorldPackByType(readOnlyState.character.world);
    const ageYears = Math.floor(readOnlyState.character.ageMonths / 12);

    return eventsToInspect.map((ev) => {
      const worldCheck = worldPack.worldRules.validateWorldSpecificEvent(readOnlyState, ev);
      if (!worldCheck.valid) {
        return {
          eventId: ev.id,
          title: ev.title,
          eligible: false,
          reason: worldCheck.reason || 'WORLD_RULE_REJECTED'
        };
      }
      if (ev.requirements?.minAgeYears !== undefined && ageYears < ev.requirements.minAgeYears) {
        return { eventId: ev.id, title: ev.title, eligible: false, reason: 'BELOW_MIN_AGE' };
      }
      if (ev.requirements?.maxAgeYears !== undefined && ageYears > ev.requirements.maxAgeYears) {
        return { eventId: ev.id, title: ev.title, eligible: false, reason: 'ABOVE_MAX_AGE' };
      }
      if (
        ev.requirements?.requiresAliveNpcRole &&
        !readOnlyState.npcs.some((n) => n.alive && n.role === ev.requirements.requiresAliveNpcRole)
      ) {
        return { eventId: ev.id, title: ev.title, eligible: false, reason: 'MISSING_REQUIRED_ACTOR_ROLE' };
      }
      return { eventId: ev.id, title: ev.title, eligible: true, reason: 'ELIGIBLE' };
    });
  }
}
