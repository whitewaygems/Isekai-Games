import {
  ALL_EVENTS,
  PHASE7_ALL_EVENTS,
  PHASE7_COMMON_EVENTS,
  PHASE7_CONTENT_PACKS,
  PHASE7_HUNTER_EVENTS,
  PHASE7_ISEKAI_EVENTS,
  PHASE85_ALL_EVENTS,
  PHASE85_CONTENT_PACKS,
  PHASE86_ALL_EVENTS,
  PHASE86_CONTENT_PACKS,
  PHASE87_ALL_100_EVENTS,
  PHASE87_CONTENT_PACKS
} from '../data/events';
import { AdaptiveLifeEngine } from './AdaptiveLifeEngine';
import {
  ContentCoverageReport,
  ContentValidationReport,
  EventIntensityLevel,
  GameEventDefinition,
  GameState,
  LegacyLifeArchiveEntry,
  LifeContextProfile
} from '../types/game';

const LEGACY_ARCHIVE_STORAGE_KEY = 'one_life_two_worlds_phase7_legacy_archive_v1';

let inMemoryLegacyArchive: LegacyLifeArchiveEntry[] = [];

export class Phase7ContentEngine {
  /**
   * Ensures all Phase 7 state properties exist on GameState (backward compatible with old saves)
   */
  public static ensurePhase7State(state: GameState): void {
    if (!state.contentPackVersion) {
      state.contentPackVersion = '7.0.0';
    }
    if (!state.templateUsageHistory) {
      state.templateUsageHistory = [];
    }
    if (!state.eventSeenHistory) {
      state.eventSeenHistory = [];
    }
    if (!state.storyChainProgress) {
      state.storyChainProgress = {};
    }
    if (!state.recentEventIntensities) {
      state.recentEventIntensities = [];
    }
    if (typeof state.lastMajorChoiceTick !== 'number') {
      state.lastMajorChoiceTick = 0;
    }
    if (!state.replayArchive) {
      state.replayArchive = this.loadLegacyReplayArchive();
    }
    if (!state.lifeContextProfile) {
      state.lifeContextProfile = this.buildLifeContextProfile(state);
    }
  }

  /**
   * Section 15: Life Path Diversity Engine — Builds LifeContextProfile for the character
   */
  public static buildLifeContextProfile(state: GameState): LifeContextProfile {
    const { character, world } = state;
    const stats = character.stats;

    let talentProfile: LifeContextProfile['talentProfile'] = 'BALANCED';
    const combatScore = stats.str + stats.agi + stats.vit;
    const magicScore = stats.mana * 2 + stats.sense;
    const intellectScore = stats.int * 2 + stats.sense;
    const commerceScore = stats.int + stats.luck * 1.5;
    const socialScore = stats.fame * 1.8 + stats.mood;

    const maxScore = Math.max(combatScore, magicScore, intellectScore, commerceScore, socialScore);
    if (maxScore === combatScore && combatScore > 65) talentProfile = 'COMBAT';
    else if (maxScore === magicScore && magicScore > 60) talentProfile = 'MAGIC';
    else if (maxScore === intellectScore && intellectScore > 60) talentProfile = 'INTELLECT';
    else if (maxScore === commerceScore && commerceScore > 60) talentProfile = 'COMMERCE';
    else if (maxScore === socialScore && socialScore > 60) talentProfile = 'SOCIAL';

    const bgText = (character.familyBackground || '').toLowerCase();
    let socialBackground: LifeContextProfile['socialBackground'] = 'COMMONER';
    if (
      bgText.includes('ขุนนาง') ||
      bgText.includes('ตระกูลใหญ่') ||
      bgText.includes('เศรษฐี') ||
      stats.money >= 500
    ) {
      socialBackground = 'NOBLE_ELITE';
    } else if (
      bgText.includes('ยากจน') ||
      bgText.includes('กำพร้า') ||
      bgText.includes('สลัม') ||
      stats.money < 50
    ) {
      socialBackground = 'DESTITUTE';
    } else if (bgText.includes('พ่อค้า') || bgText.includes('ช่าง') || stats.money >= 150) {
      socialBackground = 'MIDDLE_CLASS';
    }

    const careerInterests: string[] = [];
    if (talentProfile === 'COMBAT') careerInterests.push('combat', 'military', 'dungeon');
    if (talentProfile === 'MAGIC') careerInterests.push('magic', 'research', 'awakening');
    if (talentProfile === 'INTELLECT') careerInterests.push('research', 'career', 'scholar');
    if (talentProfile === 'COMMERCE') careerInterests.push('commerce', 'career', 'guild');
    if (talentProfile === 'SOCIAL') careerInterests.push('relationship', 'faction', 'noble');

    // Phase 7.5: Integrate past-life occupation tag into careerInterests without overpowered infant bonuses
    const prevTag = state.previousLife?.occupationTag;
    if (prevTag === 'former_teacher' || prevTag === 'former_student') {
      careerInterests.push('scholar', 'research', 'education');
    } else if (prevTag === 'former_merchant' || prevTag === 'former_business_owner') {
      careerInterests.push('commerce', 'guild', 'career');
    } else if (prevTag === 'former_researcher' || prevTag === 'former_medical') {
      careerInterests.push('research', 'magic', 'scholar');
    } else if (prevTag === 'former_craftsman' || prevTag === 'former_laborer') {
      careerInterests.push('career', 'training', 'combat');
    } else if (prevTag === 'former_office_worker' || prevTag === 'former_service_worker') {
      careerInterests.push('career', 'guild', 'relationship');
    } else if (prevTag === 'former_retiree' || prevTag === 'former_freelancer') {
      careerInterests.push('scholar', 'relationship', 'adventure');
    }

    if (careerInterests.length === 0) {
      careerInterests.push('career', 'training', 'relationship');
    }

    const activeGoals = (state.lifeGoals || []).filter((g) => g.status === 'ACTIVE');
    const personalGoals: string[] =
      activeGoals.length > 0
        ? activeGoals.map((g) => g.category)
        : ['survival', 'prosperity', 'legacy'];

    const worldCircumstances =
      world.threatLevel >= 65
        ? 'HIGH_THREAT_ERA'
        : world.economy <= 35
          ? 'ECONOMIC_RECESSION'
          : world.warTension >= 65
            ? 'WAR_TENSION'
            : 'STABLE_DEVELOPMENT';

    const lifeTraits = [...character.traits];
    if (prevTag && !lifeTraits.includes(prevTag)) {
      lifeTraits.push(prevTag);
    }

    return {
      originType: character.familyBackground || 'สามัญชน',
      talentProfile,
      careerInterests: Array.from(new Set(careerInterests)),
      socialBackground,
      personalGoals,
      worldCircumstances,
      lifeTraits
    };
  }

  /**
   * Section 11: Event Intensity Level Classification (0..5)
   */
  public static getEventIntensityLevel(ev: GameEventDefinition): EventIntensityLevel {
    if (typeof ev.intensityLevel === 'number') {
      return ev.intensityLevel;
    }
    if (ev.isRareEvent || ev.category === 'world_crisis') return 5;
    if (ev.category === 'chain') {
      if ((ev.chainStep || 1) >= 4) return 5;
      if ((ev.chainStep || 1) >= 3) return 4;
      return 3;
    }
    if (ev.category === 'awakening' || ev.category === 'milestone') return 3;
    if (ev.category === 'dungeon' || ev.category === 'faction' || ev.category === 'career') return 2;
    return 1;
  }

  /**
   * Section 12: Narrative Pacing Director
   * Spaces out high-intensity events, protects breathing room, and boosts turning points after quiet stretches
   */
  public static computePacingFactor(state: GameState, ev: GameEventDefinition): number {
    const intensity = this.getEventIntensityLevel(ev);
    const recent = state.recentEventIntensities || [];
    const lastIntensity = recent.length > 0 ? recent[recent.length - 1] : 1;
    const lastTwoHigh =
      recent.length >= 2 && recent[recent.length - 1] >= 4 && recent[recent.length - 2] >= 4;
    const monthsSinceMajor = state.tick - (state.lastMajorChoiceTick || 0);

    // Never block active follow-up chain steps
    if (ev.chainId && (ev.chainStep || 1) > 1) {
      const chainState = state.storyChainProgress?.[ev.chainId];
      if (chainState && chainState.currentStep === (ev.chainStep || 1) - 1) {
        return 1.35;
      }
    }

    // Rare Event Pacing (Section 18): keep rare events genuinely special
    if (ev.isRareEvent) {
      if (lastIntensity >= 4) return 0.35;
      return 0.85;
    }

    // Avoid consecutive intensity 4-5 bombardment
    if (intensity >= 4) {
      if (lastTwoHigh) return 0.3;
      if (lastIntensity >= 4) return 0.55;
      if (monthsSinceMajor >= 6) return 1.45;
    }

    // After high-intensity crisis, favor calm/recovery/social events (Intensity 1-2)
    if (intensity <= 2 && lastIntensity >= 4) {
      return 1.35;
    }

    // If too many quiet months passed, boost Intensity 3 turning points
    if (intensity === 3 && monthsSinceMajor >= 5) {
      return 1.3;
    }

    return 1.0;
  }

  /**
   * Sections 19, 23, 28: Multi-Factor Relevance Scoring + Replayability Memory Modifier
   * finalScore = baseWeight * contextualRelevance * storyMomentum * noveltyFactor * pacingFactor * goalRelevance * replayVarietyModifier
   */
  public static calculatePhase7RelevanceMultiplier(
    state: GameState,
    ev: GameEventDefinition
  ): number {
    this.ensurePhase7State(state);

    const profile = state.lifeContextProfile || this.buildLifeContextProfile(state);

    // 1. Contextual Relevance (LifeContextProfile & Current Stage)
    let contextualRelevance = 1.0;
    if (profile.careerInterests.includes(ev.category)) {
      contextualRelevance += 0.25;
    }
    if (profile.talentProfile === 'COMBAT' && (ev.category === 'dungeon' || ev.category === 'training')) {
      contextualRelevance += 0.2;
    } else if (profile.talentProfile === 'MAGIC' && (ev.category === 'awakening' || ev.category === 'training')) {
      contextualRelevance += 0.2;
    } else if (profile.talentProfile === 'COMMERCE' && ev.category === 'career') {
      contextualRelevance += 0.25;
    } else if (profile.talentProfile === 'SOCIAL' && (ev.category === 'relationship' || ev.category === 'faction')) {
      contextualRelevance += 0.25;
    }

    // Injury / failure recovery priority when player is injured or stressed
    const hasInjuryOrStress =
      state.character.injuries.length > 0 ||
      (state.character.activeInjuries?.length || 0) > 0 ||
      state.character.stats.stress >= 70;
    if (
      hasInjuryOrStress &&
      (ev.id.includes('recovery') ||
        ev.id.includes('rehab') ||
        ev.id === 'p7_com_061' ||
        ev.id === 'p7_isk_046' ||
        ev.id === 'p7_isk_047' ||
        ev.id === 'p7_hnt_043')
    ) {
      contextualRelevance += 0.65;
    }

    // 2. Story Momentum (Active Story Chains & Threads)
    let storyMomentum = 1.0;
    if (ev.chainId) {
      const progress = state.storyChainProgress?.[ev.chainId];
      if (progress && progress.status === 'ACTIVE') {
        if ((ev.chainStep || 1) === progress.currentStep + 1) {
          storyMomentum = 2.4; // Strong priority to continue active chain
        }
      } else if ((ev.chainStep || 1) === 1) {
        const activeChainsCount = Object.values(state.storyChainProgress || {}).filter(
          (c) => c.status === 'ACTIVE'
        ).length;
        storyMomentum = activeChainsCount < 3 ? 1.25 : 0.85;
      }
    }

    // 3. Novelty Factor (Within Current Life)
    let noveltyFactor = 1.0;
    const seenList = state.eventSeenHistory || [];
    const seenCountInThisLife = seenList.filter((id) => id === ev.id).length;
    if (seenCountInThisLife === 0) {
      noveltyFactor = 1.3;
    } else if (seenCountInThisLife === 1) {
      noveltyFactor = 0.45;
    } else {
      noveltyFactor = 0.15;
    }

    // 4. Pacing Factor (Narrative Pacing Director)
    const pacingFactor = this.computePacingFactor(state, ev);

    // 5. Goal Relevance
    let goalRelevance = 1.0;
    const activeGoals = (state.lifeGoals || []).filter((g) => g.status === 'ACTIVE');
    for (const g of activeGoals) {
      if (
        (g.category === 'wealth' && ev.category === 'career') ||
        (g.category === 'power' && (ev.category === 'dungeon' || ev.category === 'awakening')) ||
        (g.category === 'family' && ev.category === 'relationship') ||
        (g.category === 'social' && ev.category === 'faction')
      ) {
        goalRelevance = 1.25;
        break;
      }
    }

    // 6. Replay Variety Modifier (Across Past Completed Lives)
    let replayVarietyModifier = 1.0;
    const archive = state.replayArchive || [];
    if (archive.length > 0) {
      const isOngoingChainContinuation =
        Boolean(ev.chainId) &&
        (ev.chainStep || 1) > 1 &&
        Boolean(
          state.storyChainProgress?.[ev.chainId!] &&
            state.storyChainProgress?.[ev.chainId!].status === 'ACTIVE'
        );

      if (!isOngoingChainContinuation) {
        const recentLives = archive.slice(-5);
        let seenInPastLives = 0;
        for (const pastLife of recentLives) {
          if (pastLife.seenEventIds.includes(ev.id)) {
            seenInPastLives++;
          }
        }
        if (seenInPastLives === 0) {
          replayVarietyModifier = 1.35; // Boost fresh events never seen in recent lives
        } else {
          replayVarietyModifier = Math.max(0.45, 1.0 - seenInPastLives * 0.18);
        }
      }
    }

    // 7. Phase 8.5: Focus-Based Weight (1.5x-2.5x direct, 1.1x-1.4x indirect) & Life Path Memory Relevance
    const focusAndLifePathMultiplier =
      AdaptiveLifeEngine.calculateFocusAndLifePathWeightMultiplier(state, ev);

    return (
      contextualRelevance *
      storyMomentum *
      noveltyFactor *
      pacingFactor *
      goalRelevance *
      replayVarietyModifier *
      focusAndLifePathMultiplier
    );
  }

  /**
   * Records that an event was triggered/resolved and updates chain progress & pacing memory
   */
  public static recordEventSeenAndChainProgress(
    state: GameState,
    ev: GameEventDefinition,
    choiceId?: string
  ): void {
    this.ensurePhase7State(state);

    state.eventSeenHistory!.push(ev.id);

    const intensity = this.getEventIntensityLevel(ev);
    state.recentEventIntensities!.push(intensity);
    if (state.recentEventIntensities!.length > 12) {
      state.recentEventIntensities = state.recentEventIntensities!.slice(-12);
    }

    if (intensity >= 3) {
      state.lastMajorChoiceTick = state.tick;
    }

    if (ev.chainId) {
      const step = ev.chainStep || 1;
      const existing = state.storyChainProgress![ev.chainId];
      const maxStepForChain = ALL_EVENTS.filter((e) => e.chainId === ev.chainId).reduce(
        (max, e) => Math.max(max, e.chainStep || 1),
        4
      );
      const isFinalStep = step >= maxStepForChain;

      state.storyChainProgress![ev.chainId] = {
        chainId: ev.chainId,
        chainName: ev.chainName || ev.title,
        currentStep: step,
        totalSteps: maxStepForChain,
        status: isFinalStep ? 'COMPLETED' : 'ACTIVE',
        routeTag: choiceId || existing?.routeTag,
        endingTag: isFinalStep ? `${ev.id}:${choiceId || 'completed'}` : existing?.endingTag,
        updatedAtTick: state.tick
      };

      if (isFinalStep && !state.storyMemory.completedChains.includes(ev.chainId)) {
        state.storyMemory.completedChains.push(ev.chainId);
      }
    }
  }

  /**
   * Section 24 & 27: Content Pack Validator & Narrative Quality Validator
   */
  public static validateAllContentPacks(): ContentValidationReport {
    const duplicateIds: string[] = [];
    const missingReferences: string[] = [];
    const invalidPrerequisites: string[] = [];
    const missingOutcomes: string[] = [];
    const impossibleAgeConditions: string[] = [];
    const brokenStoryChains: string[] = [];
    const missingTemplateVariables: string[] = [];

    const allowedVariables = new Set([
      'name',
      'playerName',
      'characterName',
      'playerAge',
      'age',
      'ageYears',
      'npcName',
      'friendName',
      'mentorName',
      'rivalName',
      'parentName',
      'siblingName',
      'spouseName',
      'childName',
      'teacherName',
      'merchantName',
      'employerName',
      'colleagueName',
      'healerName',
      'leaderName',
      'locationName',
      'cityName',
      'kingdomName',
      'factionName',
      'hunterRank',
      'careerName',
      'blessingName',
      'race',
      'raceName',
      'itemName',
      'worldEventName',
      'childRoleThai',
      'youthRoleThai',
      'adultRoleThai',
      'parentRoleThai',
      'spouseRoleThai'
    ]);

    const idSet = new Set<string>();
    for (const ev of ALL_EVENTS) {
      if (idSet.has(ev.id)) {
        duplicateIds.push(ev.id);
      }
      idSet.add(ev.id);
    }

    for (const ev of ALL_EVENTS) {
      const minAge = ev.requirements?.minAgeYears ?? (ev.minAgeMonths ? ev.minAgeMonths / 12 : 0);
      const maxAge = ev.requirements?.maxAgeYears ?? (ev.maxAgeMonths ? ev.maxAgeMonths / 12 : 130);
      if (minAge < 0 || maxAge < minAge || minAge > 125) {
        impossibleAgeConditions.push(`${ev.id} (min:${minAge}, max:${maxAge})`);
      }

      if (ev.requirements?.prerequisiteEvents) {
        for (const reqId of ev.requirements.prerequisiteEvents) {
          if (!idSet.has(reqId)) {
            invalidPrerequisites.push(`${ev.id} -> missing prereq ${reqId}`);
          }
        }
      }

      const textToScan = [
        ev.descriptionTemplate || '',
        ...ev.choices.map((c) => `${c.text} ${c.successOutcome?.narrativeText || ''}`)
      ].join(' ');
      const matches = textToScan.match(/\{([a-zA-Z0-9_]+)\}/g) || [];
      for (const m of matches) {
        const varName = m.slice(1, -1);
        if (!allowedVariables.has(varName)) {
          missingTemplateVariables.push(`${ev.id}: unknown token ${m}`);
        }
      }

      const minChoicesRequired = ev.id.startsWith('p7_') ? 2 : 1;
      if (!ev.choices || ev.choices.length < minChoicesRequired) {
        missingOutcomes.push(`${ev.id}: fewer than ${minChoicesRequired} choices`);
      } else {
        for (const c of ev.choices) {
          if (!c.successOutcome || !c.successOutcome.narrativeText) {
            missingOutcomes.push(`${ev.id}.${c.id}: missing successOutcome.narrativeText`);
          }
          if (c.followUpEventId && !idSet.has(c.followUpEventId)) {
            missingReferences.push(`${ev.id}.${c.id} -> missing followUpEventId ${c.followUpEventId}`);
          }
          if (
            c.successOutcome?.scheduleConsequence?.forcedEventId &&
            !idSet.has(c.successOutcome.scheduleConsequence.forcedEventId)
          ) {
            missingReferences.push(
              `${ev.id}.${c.id} -> missing forcedEventId ${c.successOutcome.scheduleConsequence.forcedEventId}`
            );
          }
        }
      }
    }

    const p7ChainMap = new Map<string, GameEventDefinition[]>();
    for (const ev of PHASE7_ALL_EVENTS) {
      if (ev.chainId) {
        const list = p7ChainMap.get(ev.chainId) || [];
        list.push(ev);
        p7ChainMap.set(ev.chainId, list);
      }
    }

    for (const [chainId, nodes] of p7ChainMap.entries()) {
      if (nodes.length < 4) {
        brokenStoryChains.push(`${chainId}: expected 4 nodes, found ${nodes.length}`);
      }
      const steps = new Set(nodes.map((n) => n.chainStep));
      if (!steps.has(1) || !steps.has(2) || !steps.has(3) || !steps.has(4)) {
        brokenStoryChains.push(`${chainId}: missing one of steps 1..4`);
      }
    }

    // Validate Phase 8.5, Phase 8.6 & Phase 8.7 5-Node Continuous Story Chains
    const p85To87ChainMap = new Map<string, GameEventDefinition[]>();
    for (const ev of [...PHASE85_ALL_EVENTS, ...PHASE86_ALL_EVENTS, ...PHASE87_ALL_100_EVENTS]) {
      if (ev.chainId) {
        const list = p85To87ChainMap.get(ev.chainId) || [];
        list.push(ev);
        p85To87ChainMap.set(ev.chainId, list);
      }
    }

    for (const [chainId, nodes] of p85To87ChainMap.entries()) {
      if (nodes.length < 5) {
        brokenStoryChains.push(`${chainId}: expected 5 nodes, found ${nodes.length}`);
      }
      const steps = new Set(nodes.map((n) => n.chainStep));
      if (!steps.has(1) || !steps.has(2) || !steps.has(3) || !steps.has(4) || !steps.has(5)) {
        brokenStoryChains.push(`${chainId}: missing one of steps 1..5`);
      }
    }

    const valid =
      duplicateIds.length === 0 &&
      missingReferences.length === 0 &&
      invalidPrerequisites.length === 0 &&
      missingOutcomes.length === 0 &&
      impossibleAgeConditions.length === 0 &&
      brokenStoryChains.length === 0 &&
      missingTemplateVariables.length === 0;

    return {
      valid,
      packCount:
        PHASE7_CONTENT_PACKS.length +
        PHASE85_CONTENT_PACKS.length +
        PHASE86_CONTENT_PACKS.length +
        PHASE87_CONTENT_PACKS.length,
      totalEventsChecked: ALL_EVENTS.length,
      newPhase7EventsCount: PHASE7_ALL_EVENTS.length,
      phase7CommonCount: PHASE7_COMMON_EVENTS.length,
      phase7IsekaiCount: PHASE7_ISEKAI_EVENTS.length,
      phase7HunterCount: PHASE7_HUNTER_EVENTS.length,
      phase7ChainsCount: p7ChainMap.size,
      duplicateIds,
      missingReferences,
      invalidPrerequisites,
      missingOutcomes,
      impossibleAgeConditions,
      brokenStoryChains,
      missingTemplateVariables
    };
  }

  /**
   * Section 26: Content Coverage Analyzer
   */
  public static analyzeContentCoverage(): ContentCoverageReport {
    const byWorld = {
      common: ALL_EVENTS.filter((e) => e.world === 'common').length,
      isekai: ALL_EVENTS.filter((e) => e.world === 'isekai').length,
      hunter: ALL_EVENTS.filter((e) => e.world === 'hunter').length
    };

    const byAgeStage = {
      age0_5: 0,
      age6_11: 0,
      age12_14: 0,
      age15_20: 0,
      age21_30: 0,
      age31_50: 0,
      age51_70: 0,
      age71Plus: 0
    };

    const byCategory: Record<string, number> = {};
    let civilianAccessibleCount = 0;
    let lateLifeEventsCount = 0;
    let injuryRecoveryEventsCount = 0;
    let merchantCommerceEventsCount = 0;
    let rareEventsCount = 0;
    const allChains = new Set<string>();
    const p7Chains = new Set<string>();

    for (const ev of ALL_EVENTS) {
      byCategory[ev.category] = (byCategory[ev.category] || 0) + 1;
      if (ev.chainId) {
        allChains.add(ev.chainId);
        if (ev.id.startsWith('p7_')) {
          p7Chains.add(ev.chainId);
        }
      }

      const minAge = ev.requirements?.minAgeYears ?? (ev.minAgeMonths ? ev.minAgeMonths / 12 : 0);
      const maxAge = ev.requirements?.maxAgeYears ?? (ev.maxAgeMonths ? ev.maxAgeMonths / 12 : 95);

      if (minAge <= 5 && maxAge >= 0) byAgeStage.age0_5++;
      if (minAge <= 11 && maxAge >= 6) byAgeStage.age6_11++;
      if (minAge <= 14 && maxAge >= 12) byAgeStage.age12_14++;
      if (minAge <= 20 && maxAge >= 15) byAgeStage.age15_20++;
      if (minAge <= 30 && maxAge >= 21) byAgeStage.age21_30++;
      if (minAge <= 50 && maxAge >= 31) byAgeStage.age31_50++;
      if (minAge <= 70 && maxAge >= 51) byAgeStage.age51_70++;
      if (maxAge >= 71) byAgeStage.age71Plus++;

      if (minAge >= 50) {
        lateLifeEventsCount++;
      }

      if (!ev.requirements?.requiredRanks || ev.requirements.requiredRanks.length === 0) {
        civilianAccessibleCount++;
      }

      const textBlob = `${ev.id} ${ev.title} ${ev.descriptionTemplate}`;
      if (
        textBlob.includes('บาดเจ็บ') ||
        textBlob.includes('ฟื้นฟู') ||
        textBlob.includes('ล้มเหลว') ||
        textBlob.includes('กอบกู้') ||
        textBlob.includes('บำบัด')
      ) {
        injuryRecoveryEventsCount++;
      }

      if (
        textBlob.includes('การค้า') ||
        textBlob.includes('คาราวาน') ||
        textBlob.includes('ธุรกิจ') ||
        textBlob.includes('ลงทุน') ||
        textBlob.includes('ประมูล') ||
        textBlob.includes('พ่อค้า')
      ) {
        merchantCommerceEventsCount++;
      }

      if (ev.isRareEvent || ev.weight <= 5) {
        rareEventsCount++;
      }
    }

    return {
      totalEvents: ALL_EVENTS.length,
      byWorld,
      byAgeStage,
      byCategory,
      civilianAccessibleCount,
      lateLifeEventsCount,
      injuryRecoveryEventsCount,
      merchantCommerceEventsCount,
      rareEventsCount,
      totalChainsCount: allChains.size,
      phase7ChainsCount: p7Chains.size
    };
  }

  /**
   * Section 28 & 31: Replayability Memory System & Legacy Life Archive
   */
  public static loadLegacyReplayArchive(): LegacyLifeArchiveEntry[] {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const raw = window.localStorage.getItem(LEGACY_ARCHIVE_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as LegacyLifeArchiveEntry[];
          if (Array.isArray(parsed)) {
            inMemoryLegacyArchive = parsed;
            return parsed;
          }
        }
      }
    } catch {
      // Fallback to in-memory archive in headless/test environments
    }
    return [...inMemoryLegacyArchive];
  }

  public static saveLegacyReplayArchive(entries: LegacyLifeArchiveEntry[]): void {
    inMemoryLegacyArchive = entries.slice(-25);
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(
          LEGACY_ARCHIVE_STORAGE_KEY,
          JSON.stringify(inMemoryLegacyArchive)
        );
      }
    } catch {
      // Ignore storage quota errors in headless mode
    }
  }

  public static recordCompletedLifeToLegacyArchive(state: GameState): LegacyLifeArchiveEntry {
    this.ensurePhase7State(state);

    const ageYearsReached = Math.floor(state.character.ageMonths / 12);
    const importantRelationships = state.npcs
      .filter((n) => n.affection >= 50 || n.role === 'spouse' || n.role === 'child')
      .slice(0, 5)
      .map((n) => `${n.name} (${n.role})`);

    const seenEventIds = [...(state.eventSeenHistory || [])];
    if (state.storyMemory?.eventHistory) {
      seenEventIds.push(...state.storyMemory.eventHistory);
    }

    const completedGoals = (state.lifeGoals || []).filter((g) => g.currentTier >= 1);

    const entry: LegacyLifeArchiveEntry = {
      lifeId: `life_${state.seed}_${state.tick}`,
      seed: state.seed,
      world: state.world.worldType,
      characterName: state.character.name,
      origin: state.character.familyBackground || 'สามัญชน',
      race: state.character.race,
      mainCareer: state.character.careerName,
      highestRank: state.highestRankAchieved || state.character.rank,
      ageYearsReached,
      majorChoicesCount: state.storyMemory.majorLifeEvents.length,
      importantRelationships,
      worldEnding:
        state.worldStory?.endingTitle ||
        `ยุคสมัยแห่ง ${state.world.primaryCityName} (เสถียรภาพ ${state.world.stability}%)`,
      lifeGoalCompleted:
        completedGoals.length > 0
          ? completedGoals.map((g) => g.title).join(', ')
          : 'ใช้ชีวิตตามวิถีของตนเอง',
      majorAchievements:
        state.character.achievements.length > 0
          ? [...state.character.achievements]
          : [`ดำรงชีพถึงอายุ ${ageYearsReached} ปี ในฐานะ ${state.character.careerName}`],
      deathCause: state.character.deathCause || 'สิ้นอายุขัยตามธรรมชาติ',
      seenEventIds: Array.from(new Set(seenEventIds)),
      completedAtTimestamp: new Date().toISOString()
    };

    const existing = this.loadLegacyReplayArchive().filter((e) => e.lifeId !== entry.lifeId);
    existing.push(entry);
    this.saveLegacyReplayArchive(existing);
    state.replayArchive = existing;
    return entry;
  }
}
