import {
  ActiveEventInstance,
  GameEventDefinition,
  GameState,
  NPCEntity
} from '../types/game';
import { RelationshipEngine } from './RelationshipEngine';
import { ContextualRealismEngine } from './ContextualRealismEngine';
import { WorldGenesisEngine } from './WorldGenesisEngine';
import { Phase91EventIntelligenceEngine } from './Phase91EventIntelligenceEngine';

export class NarrativeEngine {
  public static renderEventText(
    state: GameState,
    template: string,
    targetNpc?: NPCEntity,
    actorBindings?: Record<string, string>
  ): string {
    return WorldGenesisEngine.resolveAndValidateText(
      state,
      template,
      actorBindings,
      targetNpc
    );
  }

  public static selectDescriptionTemplate(
    state: GameState,
    eventDef: GameEventDefinition
  ): string {
    const { character, storyFlags } = state;

    if (eventDef.descriptionVariants && eventDef.descriptionVariants.length > 0) {
      for (const variant of eventDef.descriptionVariants) {
        const cond = variant.condition;
        let matches = true;

        if (cond.requiredTraitIds && cond.requiredTraitIds.length > 0) {
          if (!cond.requiredTraitIds.some((t) => character.traits.includes(t))) {
            matches = false;
          }
        }

        if (matches && cond.requiredFlags && cond.requiredFlags.length > 0) {
          if (!cond.requiredFlags.every((f) => Boolean(storyFlags[f]) || Boolean(state.storyMemory?.flags?.[f]))) {
            matches = false;
          }
        }

        if (matches && cond.requiredCareerIds && cond.requiredCareerIds.length > 0) {
          if (!cond.requiredCareerIds.includes(character.careerId)) {
            matches = false;
          }
        }

        if (matches && cond.minStats) {
          for (const [k, minVal] of Object.entries(cond.minStats)) {
            const cur = character.stats[k as keyof typeof character.stats];
            if (typeof minVal === 'number' && cur < minVal) {
              matches = false;
              break;
            }
          }
        }

        if (matches && cond.maxStats) {
          for (const [k, maxVal] of Object.entries(cond.maxStats)) {
            const cur = character.stats[k as keyof typeof character.stats];
            if (typeof maxVal === 'number' && cur > maxVal) {
              matches = false;
              break;
            }
          }
        }

        if (matches) {
          return variant.text;
        }
      }
    }

    return eventDef.descriptionTemplate;
  }

  public static instantiateActiveEvent(
    state: GameState,
    eventDef: GameEventDefinition,
    triggerReason?: string,
    preferredActorBindings?: Record<string, string>,
    preferredTargetNpcId?: string
  ): ActiveEventInstance {
    ContextualRealismEngine.ensurePhase65State(state);

    // Phase 8.6 & Phase 9.2.1: Bind persistent NPC actors for this event instance
    const { actorBindings, primaryNpc: targetNpc } = WorldGenesisEngine.bindActorsForEvent(
      state,
      eventDef,
      preferredActorBindings,
      preferredTargetNpcId
    );

    ContextualRealismEngine.recordDeveloperEventTrace(state, {
      tick: state.tick,
      eventId: eventDef.id,
      playerAgeMonths: state.character.ageMonths,
      eventMinAgeMonths: ContextualRealismEngine.getEffectiveMinAgeMonths(eventDef),
      eventMaxAgeMonths: ContextualRealismEngine.getEffectiveMaxAgeMonths(eventDef),
      boundActors: { ...actorBindings },
      eligibilityResult: 'ACCEPTED'
    });

    const priorityInfo = ContextualRealismEngine.calculateContextualPriorityAndScore(
      state,
      eventDef
    );
    const effectiveReason = triggerReason || priorityInfo.reason;
    const contextSnapshot = ContextualRealismEngine.buildContextSnapshot(
      state,
      eventDef,
      targetNpc,
      effectiveReason
    );

    const resolvedTitle = this.renderEventText(
      state,
      eventDef.title,
      targetNpc,
      actorBindings
    );

    const chosenTemplate = this.selectDescriptionTemplate(state, eventDef);
    const baseRenderedDescription = this.renderEventText(
      state,
      chosenTemplate,
      targetNpc,
      actorBindings
    );
    const adaptedDescription = ContextualRealismEngine.adaptNarrativeForContext(
      state,
      baseRenderedDescription,
      eventDef,
      contextSnapshot,
      targetNpc
    );
    const renderedDescription = this.renderEventText(
      state,
      adaptedDescription,
      targetNpc,
      actorBindings
    );
    const rawSituationSummary = ContextualRealismEngine.buildSituationSummary(
      state,
      eventDef,
      contextSnapshot,
      targetNpc
    );
    const situationSummary = this.renderEventText(
      state,
      rawSituationSummary,
      targetNpc,
      actorBindings
    );

    // Phase 9.1: Run Intelligent Choice Pipeline (Scenario Contract + Relevance Validation + Contextual Actions + Semantic Deduplication)
    const pipelineResult = Phase91EventIntelligenceEngine.runIntelligentChoicePipeline(
      state,
      eventDef,
      targetNpc
    );

    const finalChoices = pipelineResult.choices.map((ec) => ({
      ...ec,
      choice: {
        ...ec.choice,
        text: this.renderEventText(state, ec.choice.text, targetNpc, actorBindings),
        shortTermPreview: this.renderEventText(
          state,
          ec.choice.shortTermPreview,
          targetNpc,
          actorBindings
        ),
        longTermPreview: this.renderEventText(
          state,
          ec.choice.longTermPreview,
          targetNpc,
          actorBindings
        )
      }
    }));

    // Record Phase 6.5 Story Diagnostic Trace
    ContextualRealismEngine.recordDiagnosticTrace(state, {
      tick: state.tick,
      ageDisplay: contextSnapshot.ageDisplay,
      eventId: eventDef.id,
      eventTitle: resolvedTitle,
      triggerReason: effectiveReason,
      priorityTier: priorityInfo.priorityTier,
      passedConditions: [
        'A_TIME',
        'B_CHARACTER',
        'C_NPC',
        'D_RELATIONSHIP',
        'E_LOCATION',
        'F_WORLD',
        'G_STORY',
        'H_RESOURCE',
        'I_KNOWLEDGE',
        'J_OUTCOME',
      ],
      relevantNpcId: targetNpc?.id,
      relevantNpcName: targetNpc?.name,
      locationContext:
        targetNpc && targetNpc.location && targetNpc.location !== contextSnapshot.locationId
          ? `${contextSnapshot.locationId} -> ${targetNpc.location} (Remote)`
          : contextSnapshot.locationId,
      historyRefs: contextSnapshot.historyReferences,
      choiceDiagnostics: finalChoices.map((ec) => ({
        choiceId: ec.choice.id,
        text: ec.choice.text,
        available: ec.isAvailable,
        reason: ec.unavailableReason,
        successChance: ec.calculatedSuccessChance,
        limitationNote: ec.limitationNote,
      })),
      consequencesCreated: [],
      chainStepInfo: eventDef.chainId
        ? `${eventDef.chainId} (Step ${eventDef.chainStep || 1})`
        : undefined,
    });

    return {
      instanceId: `evinst_${state.tick}_${eventDef.id}`,
      eventId: eventDef.id,
      title: resolvedTitle,
      category: eventDef.category,
      chainId: eventDef.chainId,
      chainStep: eventDef.chainStep,
      renderedDescription,
      targetNpcId: targetNpc?.id,
      targetNpcName: targetNpc?.name,
      targetNpcRole: targetNpc ? RelationshipEngine.getRoleThaiLabel(targetNpc.role) : undefined,
      actorBindings,
      contextSnapshot,
      situationSummary,
      priorityTier: priorityInfo.priorityTier,
      choices: finalChoices,
      scenarioContract: pipelineResult.contract,
    };
  }
}

