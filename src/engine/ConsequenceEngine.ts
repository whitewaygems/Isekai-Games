import {
  CharacterStats,
  EventChoiceDefinition,
  EventOutcomeDefinition,
  GameState,
  NPCEntity,
  RiskLevel,
  StructuredOutcomeLayers
} from '../types/game';
import { SeededRNG } from '../utils/rng';
import {
  getRankIndex,
  generateDeterministicNpcThaiName
} from '../data/common';
import { getEventById } from '../data/events';
import { getStoryNodeById } from '../data/mainStoryCatalog';
import { CharacterEngine } from './CharacterEngine';
import { CulturalNamingEngine } from './CulturalNamingEngine';
import { CareerEngine } from './CareerEngine';
import { RPGProgressionEngine } from './RPGProgressionEngine';
import { NPCSimulationEngine } from './NPCSimulationEngine';
import { WorldSimulationEngine } from './WorldSimulationEngine';
import { ButterflyEffectEngine } from './ButterflyEffectEngine';
import { NarrativeEngine } from './NarrativeEngine';
import { RelationshipEngine } from './RelationshipEngine';
import { MainStoryDirector } from './MainStoryDirector';
import { ContextualRealismEngine } from './ContextualRealismEngine';
import { Phase7ContentEngine } from './Phase7ContentEngine';
import { AdaptiveLifeEngine } from './AdaptiveLifeEngine';
import { WorldGenesisEngine } from './WorldGenesisEngine';
import { Phase87AwakeningAndSkillEngine } from './Phase87AwakeningAndSkillEngine';
import { PHASE99_EVENT_ARCHETYPES_BY_ID } from '../data/phase99EventArchetypesCatalog';

export class ConsequenceEngine {
  public static applyChoiceOutcome(
    state: GameState,
    eventId: string,
    eventTitle: string,
    choice: EventChoiceDefinition,
    successChance: number,
    _riskLevel: RiskLevel,
    rng: SeededRNG,
    targetNpcId?: string,
    actorBindings?: Record<string, string>
  ): {
    succeeded: boolean;
    narrativeText: string;
    deltas: string[];
    structuredLayers: StructuredOutcomeLayers;
  } {
    ContextualRealismEngine.ensurePhase65State(state);
    Phase7ContentEngine.ensurePhase7State(state);
    AdaptiveLifeEngine.ensurePhase85State(state);
    const prevPowerVM = AdaptiveLifeEngine.buildPowerStatusViewModel(state);
    const evDef = getEventById(eventId);
    if (evDef) {
      Phase7ContentEngine.recordEventSeenAndChainProgress(state, evDef, choice.id);
    }
    const roll = rng.next() * 100;
    const succeeded = choice.difficulty <= 0 || !choice.failureOutcome || roll <= successChance;
    const outcome: EventOutcomeDefinition = succeeded
      ? choice.successOutcome
      : choice.failureOutcome || choice.successOutcome;

    const { character } = state;
    const ageYears = Math.floor(character.ageMonths / 12);
    const ageMonths = character.ageMonths % 12;
    const deltas: string[] = [];

    // 1. Stat Changes
    if (outcome.statChanges) {
      for (const [k, delta] of Object.entries(outcome.statChanges)) {
        if (typeof delta !== 'number' || delta === 0) continue;
        const key = k as keyof CharacterStats;
        character.stats[key] += delta;
        const sign = delta > 0 ? '+' : '';
        deltas.push(`${key.toUpperCase()} ${sign}${delta}`);
      }
    }

    // Track guild acceptance/refusal choices explicitly for Phase 6.5 Story & Guild Consistency
    if (
      choice.id === 'c_reject_guild_solo' ||
      choice.id.includes('reject_guild') ||
      choice.id.includes('decline_guild')
    ) {
      state.storyFlags['refused_guild_offer'] = true;
      character.isGuildMember = false;
    } else if (
      choice.id === 'c_join_top_guild' ||
      choice.id.includes('join_guild') ||
      choice.id.includes('accept_guild')
    ) {
      character.isGuildMember = true;
      state.storyFlags['joined_major_guild'] = true;
      delete state.storyFlags['refused_guild_offer'];
    }

    // 2. Story Flags & Butterfly Ledger & StoryMemory
    if (outcome.setFlags) {
      for (const flag of outcome.setFlags) {
        state.storyFlags[flag] = true;
        if (state.storyMemory) {
          state.storyMemory.flags[flag] = true;
        }
        deltas.push(`Flag: ${flag}`);
        if (flag === 'refused_guild_offer' || flag === 'hunter_independent_path') {
          character.isGuildMember = false;
        }
        if (flag === 'joined_major_guild' || flag === 'guild_registered') {
          character.isGuildMember = true;
          delete state.storyFlags['refused_guild_offer'];
        }
        if (
          flag === 'hunter_awakened' ||
          flag === 'isekai_blessing_awakened' ||
          flag === 'awakened_hunter' ||
          flag === 'late_awakening_triggered'
        ) {
          const awkRes = Phase87AwakeningAndSkillEngine.activateAwakening(
            state,
            `ตื่นพลังจากเหตุการณ์ "${eventTitle}" ตอนอายุ ${ageYears} ปี`
          );
          character.turningPoints.push(
            `ตื่นรู้พลัง "${character.blessingOrPowerName}" ตอนอายุ ${ageYears} ปี`
          );
          if (awkRes.grantedSkillNames.length > 0) {
            deltas.push(`ปลดล็อกทักษะเริ่มต้น: ${awkRes.grantedSkillNames.join(', ')}`);
          }
          // Only set Hunter Rank if character is age >= 15 or explicitly registering
          if (character.world === 'hunter' && ageYears >= 15 && character.rank === 'NONE') {
            character.rank = 'E';
            character.hunterRegistered = true;
            character.hunterRegisteredAtTick = state.tick;
            if (getRankIndex('E') > getRankIndex(state.highestRankAchieved)) {
              state.highestRankAchieved = 'E';
            }
          }
        }
        if (flag === 'hunter_non_awakened' && character.world === 'hunter' && !state.storyFlags['hunter_awakened']) {
          character.awakened = false;
          character.awakeningStage = 'UNAWAKENED';
          character.powerUsageStatus = 'DORMANT';
        }
        if (flag === 'rank_trial_cooldown_active') {
          character.rankExamCooldownUntilTick = state.tick + 6;
        }
        if (flag === 'p85_mana_circuit_purified' || flag === 'p85_power_calibrated') {
          delete state.storyFlags['power_sealed'];
          delete state.storyFlags['power_dormant'];
          state.powerStatusOverride = null;
          if (character.awakened) {
            character.powerUsageStatus = 'ACTIVE';
          }
        }
        if (flag === 'power_sealed') {
          state.powerStatusOverride = 'POWER_SEALED';
          character.powerUsageStatus = 'SEALED';
        }
        if (flag === 'power_dormant') {
          state.powerStatusOverride = 'POWER_DORMANT';
          character.powerUsageStatus = 'DORMANT';
        }
        if (flag === 'power_lost') {
          state.powerStatusOverride = 'POWER_LOST';
          character.powerUsageStatus = 'LOST';
        }
        ButterflyEffectEngine.recordDecisionOrigin(
          state,
          eventId,
          choice.id,
          `${eventTitle}: ${choice.text}`,
          flag
        );
      }

      ContextualRealismEngine.recordDiscoveredFactsFromFlags(
        state,
        outcome.setFlags,
        eventTitle
      );
    }

    if (outcome.removeFlags) {
      for (const flag of outcome.removeFlags) {
        delete state.storyFlags[flag];
        if (state.storyMemory) {
          delete state.storyMemory.flags[flag];
        }
      }
    }

    // 3. Career Change (with Phase 8.7 Hunter Career Gate enforcement)
    if (outcome.changeCareerId) {
      const gateCheck = Phase87AwakeningAndSkillEngine.checkHunterCareerGate(
        state,
        outcome.changeCareerId
      );
      if (gateCheck.allowed) {
        CareerEngine.setCareer(state, outcome.changeCareerId, false);
        deltas.push(`อาชีพใหม่: ${character.careerName}`);
        character.turningPoints.push(`ก้าวเข้าสู่อาชีพ "${character.careerName}" ตอนอายุ ${ageYears} ปี`);
      } else {
        // Fallback to civilian Hunter Support career if an unawakened character triggered a Hunter combat career outcome
        CareerEngine.setCareer(state, 'hunter_gate_analyst', false);
        deltas.push(`อาชีพสายสนับสนุน: ${character.careerName}`);
      }
    }

    // 4. Rank Grant
    if (outcome.grantRank) {
      // Only grant Hunter rank if character is awakened (or in Isekai world)
      if (character.world === 'isekai' || character.awakened) {
        if (getRankIndex(outcome.grantRank) > getRankIndex(character.rank)) {
          character.rank = outcome.grantRank;
          if (character.world === 'hunter' && character.rank !== 'NONE') {
            character.hunterRegistered = true;
            character.hunterRegisteredAtTick = character.hunterRegisteredAtTick || state.tick;
          }
          if (
            character.world === 'isekai' &&
            outcome.grantRank !== 'SS' &&
            outcome.grantRank !== 'SSS'
          ) {
            character.adventurerRank = outcome.grantRank;
          }
          if (getRankIndex(character.rank) > getRankIndex(state.highestRankAchieved)) {
            state.highestRankAchieved = character.rank;
          }
          deltas.push(`เลื่อนเป็น Rank ${character.rank}`);
        }
      }
    }

    // 5. Skill Grant (Phase 8.7 Mastery + Evolution + Legacy EXP sync)
    if (outcome.grantSkillId) {
      const p87Sk = Phase87AwakeningAndSkillEngine.grantOrAdvanceSkill(
        state,
        outcome.grantSkillId,
        Math.max(12, Math.round((outcome.grantSkillExp || 35) * 0.45)),
        'SKILL_EVENT'
      );
      if (p87Sk.newlyLearned && p87Sk.skillName) {
        deltas.push(`เรียนรู้ทักษะใหม่: ${p87Sk.skillName} (ความชำนาญ ${p87Sk.newMastery}/100)`);
      } else if (p87Sk.leveledUp && p87Sk.skillName) {
        deltas.push(`ทักษะ ${p87Sk.skillName} เลื่อนเป็น Lv.${p87Sk.newLevel} (${p87Sk.newMastery}/100)`);
      } else if (p87Sk.skillName) {
        deltas.push(`ทักษะ ${p87Sk.skillName} +ความชำนาญ (${p87Sk.newMastery}/100)`);
      }
      if (p87Sk.evolvedToSkillName) {
        deltas.push(`วิวัฒนาการทักษะเป็น: ${p87Sk.evolvedToSkillName}!`);
      }
    } else if (outcome.grantSkillExp && character.skills.length > 0) {
      const topSk = character.skillTrainingPriorityId || character.skills[0].id;
      const p87Sk = Phase87AwakeningAndSkillEngine.grantOrAdvanceSkill(
        state,
        topSk,
        Math.max(8, Math.round(outcome.grantSkillExp * 0.35)),
        'SKILL_EVENT'
      );
      if (p87Sk.skillName) {
        deltas.push(`ทักษะ ${p87Sk.skillName} +ความชำนาญ (${p87Sk.newMastery}/100)`);
      }
    }

    // Always synchronize Awakening & PowerDefinition consistency after choice effects
    Phase87AwakeningAndSkillEngine.syncAndRepairAwakeningConsistency(state);

    // 6. Equipment Grant
    if (outcome.grantEquipment) {
      RPGProgressionEngine.grantEquipmentToCharacter(character, outcome.grantEquipment);
      deltas.push(`ได้รับยุทธภัณฑ์: ${outcome.grantEquipment.name}`);
      character.achievements.push(`ครอบครอง ${outcome.grantEquipment.name}`);
    }

    // 7. NPC Effects & RelationshipMemory
    if (outcome.npcEffects) {
      const eff = outcome.npcEffects;
      if (eff.spawnNewNpc) {
        const spawnId = eff.spawnNewNpc.id || RelationshipEngine.allocateNextNpcId(state, 'npc_spawn');
        const spawnGender = rng.chance(0.5) ? 'male' : 'female';
        const usedFullNames = new Set(state.npcs.map((n) => n.name));
        usedFullNames.add(character.name);
        const spawnCultureId =
          eff.spawnNewNpc.role === 'child' || eff.spawnNewNpc.role === 'sibling' || eff.spawnNewNpc.role === 'parent'
            ? character.namingCultureId ||
              CulturalNamingEngine.resolveDefaultNamingCulture({
                world: character.world,
                race: character.race,
                familyBackground: character.familyBackground,
              })
            : CulturalNamingEngine.resolveDefaultNamingCulture({
                world: character.world,
                race: character.race,
                regionName: state.world.primaryCityName,
                rng,
              });
        const forcedFamilyName =
          eff.spawnNewNpc.role === 'child' || eff.spawnNewNpc.role === 'sibling' || eff.spawnNewNpc.role === 'parent'
            ? character.familyName
            : undefined;
        const spawnNaming = CulturalNamingEngine.generateCulturalName({
          world: character.world,
          gender: spawnGender,
          rng,
          namingCultureId: spawnCultureId,
          forcedFamilyName,
          usedDisplayNames: usedFullNames,
        });
        const finalSpawnName =
          eff.spawnNewNpc.name && !usedFullNames.has(eff.spawnNewNpc.name)
            ? eff.spawnNewNpc.name
            : spawnNaming.displayName;
        const spawnAgeMonths = eff.spawnNewNpc.role === 'child' ? 0 : character.ageMonths;
        const newNpc: NPCEntity = {
          id: spawnId,
          name: finalSpawnName,
          givenName: spawnNaming.givenName,
          familyName: spawnNaming.familyName,
          displayName: finalSpawnName,
          namingCultureId: spawnCultureId,
          cultureId: spawnCultureId,
          gender: spawnGender,
          ageMonths: spawnAgeMonths,
          birthWorldMonth: state.tick - spawnAgeMonths,
          maxLifespanMonths: rng.nextInt(72, 95) * 12,
          role: eff.spawnNewNpc.role,
          affection: 45,
          trust: 45,
          stats: {
            power: spawnAgeMonths < 144 ? 8 : eff.spawnNewNpc.rank === 'S' ? 350 : 35,
            int: spawnAgeMonths < 144 ? 15 : 40,
            vit: spawnAgeMonths < 144 ? 18 : 40,
            wealth: spawnAgeMonths < 144 ? 10 : 100
          },
          traits: ['ตัวละครสำคัญในชะตาชีวิต'],
          careerId: 'npc_custom',
          careerName: eff.spawnNewNpc.careerName,
          rank: spawnAgeMonths < 144 ? 'NONE' : eff.spawnNewNpc.rank,
          factionId: state.world.factions[0].id,
          factionName: state.world.factions[0].name,
          goals: eff.spawnNewNpc.goals,
          memory: [
            {
              tick: state.tick,
              ageYears,
              summary: `เริ่มต้นสายสัมพันธ์กับ ${character.name} จากเหตุการณ์ "${eventTitle}"`,
              tag: 'met_player'
            }
          ],
          alive: true,
          location: state.world.primaryCityName,
          inParty: false,
          tier: 1,
          knownToPlayer: true,
          race: character.race,
          awakened: spawnAgeMonths >= 144 && eff.spawnNewNpc.rank !== 'NONE',
          age12MilestoneEvaluated: spawnAgeMonths >= 144,
          powerStatusCode:
            spawnAgeMonths >= 144 && eff.spawnNewNpc.rank !== 'NONE'
              ? character.world === 'isekai'
                ? 'POWER_AVAILABLE'
                : 'AWAKENED'
              : 'UNAWAKENED',
          relationshipTags:
            eff.spawnNewNpc.role === 'parent' || eff.spawnNewNpc.role === 'sibling' || eff.spawnNewNpc.role === 'child'
              ? ['Family']
              : eff.spawnNewNpc.role === 'rival'
              ? ['Rival']
              : eff.spawnNewNpc.role === 'mentor'
              ? ['Mentor']
              : ['Friend'],
          relationshipMemories: [],
          careerHistory: [eff.spawnNewNpc.careerName],
          lifeHistory: [],
          parentIds: eff.spawnNewNpc.role === 'child' ? [character.characterId || 'player'] : [],
          childrenIds: [],
          personalityTraits: ['รอบคอบ', 'ภักดีต่อองค์กร']
        };
        CulturalNamingEngine.applyCulturalIdentityToNpc(
          newNpc,
          character.world,
          {
            ...spawnNaming,
            displayName: finalSpawnName,
          },
          'reg_capital',
          state.world.primaryCityName,
          eff.spawnNewNpc.role === 'child' || eff.spawnNewNpc.role === 'sibling' || eff.spawnNewNpc.role === 'parent'
            ? character.familyId || `fam_player_${state.seed}`
            : `fam_${spawnId}`
        );
        state.npcs.push(newNpc);
        if (state.npcRegistry) state.npcRegistry[newNpc.id] = newNpc;
        deltas.push(`สายสัมพันธ์ใหม่: ${newNpc.name}`);
        if (state.storyMemory) {
          state.storyMemory.relationshipMemory.unshift({
            npcId: newNpc.id,
            npcName: newNpc.name,
            tick: state.tick,
            ageYears,
            actionTag: 'met_player',
            affectionDelta: 45,
            summary: `พบและสร้างสายสัมพันธ์กับ ${newNpc.name} (${eventTitle})`
          });
        }
      }

      const roleBoundNpcId = eff.role ? actorBindings?.[eff.role] : undefined;
      const resolvedId =
        eff.npcId ||
        roleBoundNpcId ||
        targetNpcId ||
        actorBindings?.['primary'] ||
        actorBindings?.['npc'];
      const targetNpc =
        (resolvedId ? state.npcs.find((n) => n.id === resolvedId && n.alive) : undefined) ||
        (eff.role ? WorldGenesisEngine.findBestNpcForRoleOrSlot(state, eff.role) : undefined);

      if (targetNpc) {
        if (eff.affectionDelta) {
          targetNpc.affection = Math.max(-100, Math.min(100, targetNpc.affection + eff.affectionDelta));
          const sign = eff.affectionDelta > 0 ? '+' : '';
          deltas.push(`ความสัมพันธ์ ${targetNpc.name} ${sign}${eff.affectionDelta}`);
        }
        if (eff.trustDelta) {
          targetNpc.trust = Math.max(-100, Math.min(100, targetNpc.trust + eff.trustDelta));
        }
        RelationshipEngine.syncRelationshipTags(targetNpc);
        if (eff.addMemoryText) {
          targetNpc.memory.unshift({
            tick: state.tick,
            ageYears,
            summary: eff.addMemoryText,
            tag: eff.addMemoryTag || 'event'
          });
          if (state.storyMemory) {
            state.storyMemory.relationshipMemory.unshift({
              npcId: targetNpc.id,
              npcName: targetNpc.name,
              tick: state.tick,
              ageYears,
              actionTag: eff.addMemoryTag || 'event',
              affectionDelta: eff.affectionDelta || 0,
              summary: eff.addMemoryText
            });
          }
        }
        if (eff.killNpc) {
          NPCSimulationEngine.markNpcDead(
            targetNpc,
            state.tick,
            `เสียชีวิตในเหตุการณ์ "${eventTitle}"`,
            ageYears
          );
          ButterflyEffectEngine.cancelConsequencesForDeadNpc(state, targetNpc.id, targetNpc.name);
          deltas.push(`${targetNpc.name} เสียชีวิต`);
        }
      }
    }

    // 8. World State Changes & WorldImpacts
    if (outcome.worldChanges) {
      const metricDeltas: string[] = [];
      for (const [k, delta] of Object.entries(outcome.worldChanges)) {
        const key = k as keyof typeof outcome.worldChanges;
        if (typeof delta === 'number' && typeof state.world[key] === 'number') {
          (state.world[key] as number) += delta;
          metricDeltas.push(`${key} ${delta > 0 ? '+' : ''}${delta}`);
        }
      }
      WorldSimulationEngine.clampWorldMetrics(state.world);
      deltas.push('สถานะโลกเปลี่ยนแปลง');
      if (state.storyMemory && metricDeltas.length > 0) {
        state.storyMemory.worldImpacts.unshift({
          id: `wimp_${state.tick}_${eventId}`,
          tick: state.tick,
          ageYears,
          headline: `${eventTitle}: ${choice.text}`,
          metricDeltas
        });
      }
    }

    const roleBoundId = outcome.npcEffects?.role
      ? actorBindings?.[outcome.npcEffects.role]
      : undefined;
    const resolvedTargetNpc =
      (outcome.npcEffects?.npcId
        ? state.npcs.find((n) => n.id === outcome.npcEffects?.npcId)
        : undefined) ||
      (roleBoundId ? state.npcs.find((n) => n.id === roleBoundId) : undefined) ||
      (targetNpcId ? state.npcs.find((n) => n.id === targetNpcId) : undefined) ||
      (outcome.npcEffects?.role
        ? WorldGenesisEngine.findBestNpcForRoleOrSlot(state, outcome.npcEffects.role)
        : undefined);

    // 9. Scheduled Butterfly Consequences (enforce target event minAgeMonths and preserve bound actors)
    if (outcome.scheduleConsequence) {
      const sc = outcome.scheduleConsequence;
      const forcedDef = sc.forcedEventId ? getEventById(sc.forcedEventId) : undefined;
      const p99ArchMinMonths =
        sc.forcedEventId && sc.forcedEventId.startsWith('p99_proc__')
          ? (PHASE99_EVENT_ARCHETYPES_BY_ID[sc.forcedEventId.replace('p99_proc__', '')]?.minAgeYears || 0) * 12
          : 0;
      const reqMinAgeMonths = forcedDef
        ? forcedDef.requirements?.minAgeMonths ??
          forcedDef.minAgeMonths ??
          (typeof forcedDef.requirements?.exactAgeYears === 'number'
            ? forcedDef.requirements.exactAgeYears * 12
            : typeof forcedDef.requirements?.minAgeYears === 'number'
            ? forcedDef.requirements.minAgeYears * 12
            : 0)
        : p99ArchMinMonths;
      const minRequiredDelay = Math.max(sc.delayMonths, Math.max(0, reqMinAgeMonths - character.ageMonths));

      ButterflyEffectEngine.scheduleConsequence(state, {
        triggerTick: state.tick + minRequiredDelay,
        sourceEventId: eventId,
        sourceChoiceId: choice.id,
        createdAtTick: state.tick,
        description: sc.description,
        forcedEventId: sc.forcedEventId,
        flagToSet: sc.flagToSet,
        requiredAliveNpcId: sc.requiredAliveNpcId || resolvedTargetNpc?.id,
        requiredAliveNpcRole: sc.requiredAliveNpcRole,
        actorBindings: actorBindings ? { ...actorBindings } : undefined,
        npcEffect: sc.makeNpcLeader
          ? {
              npcId: sc.requiredAliveNpcId || resolvedTargetNpc?.id,
              roleFilter: 'friend',
              makeFactionLeader: true,
              affectionDelta: 20
            }
          : undefined,
        worldEffect: sc.worldEffect
      });
    }

    // Follow-up chain event scheduling if specified on choice (only if not already scheduled via outcome.scheduleConsequence)
    if (succeeded && choice.followUpEventId && !outcome.scheduleConsequence?.forcedEventId) {
      const followDef = getEventById(choice.followUpEventId);
      const reqMinAgeMonths = followDef
        ? followDef.requirements?.minAgeMonths ??
          followDef.minAgeMonths ??
          (typeof followDef.requirements?.exactAgeYears === 'number'
            ? followDef.requirements.exactAgeYears * 12
            : typeof followDef.requirements?.minAgeYears === 'number'
            ? followDef.requirements.minAgeYears * 12
            : 0)
        : 0;
      const minRequiredDelay = Math.max(
        choice.followUpDelayMonths || 12,
        Math.max(0, reqMinAgeMonths - character.ageMonths)
      );

      ButterflyEffectEngine.scheduleConsequence(state, {
        triggerTick: state.tick + minRequiredDelay,
        sourceEventId: eventId,
        sourceChoiceId: choice.id,
        createdAtTick: state.tick,
        description: `เหตุการณ์ต่อเนื่องจาก ${eventTitle}`,
        forcedEventId: choice.followUpEventId,
        requiredAliveNpcId: resolvedTargetNpc?.id,
        actorBindings: actorBindings ? { ...actorBindings } : undefined
      });
    }

    // 10. Permanent injury or direct death
    if (outcome.permanentInjury && !character.injuries.includes(outcome.permanentInjury)) {
      character.injuries.push(outcome.permanentInjury);
      deltas.push(`บาดแผลถาวร: ${outcome.permanentInjury}`);
    }

    if (outcome.causeDeathReason) {
      character.stats.hp = 0;
      character.alive = false;
      character.deathCause = outcome.causeDeathReason;
      character.deathTick = state.tick;
    }

    // Clamp stats & keep personalFinances.cash 1:1 synchronized
    CharacterEngine.clampStats(character.stats, ageYears, character.awakened);
    if (state.personalFinances) {
      state.personalFinances.cash = character.stats.money;
    }

    // Select state-aware outcome narrative (Section 8: lowHealthVariantText if HP < 40)
    const rawNarrative =
      character.stats.hp < 40 && outcome.lowHealthVariantText
        ? outcome.lowHealthVariantText
        : outcome.narrativeText;

    const renderedNarrative = NarrativeEngine.renderEventText(
      state,
      rawNarrative,
      resolvedTargetNpc,
      actorBindings
    );

    // Phase 8.6: Multi-Layer Choice Consequence Propagation (Player -> NPC -> Social Network -> Region -> Story Threads)
    const structuredLayers = WorldGenesisEngine.propagateMultiLayerChoiceConsequences(
      state,
      eventId,
      eventTitle,
      choice,
      outcome,
      succeeded,
      resolvedTargetNpc?.id,
      actorBindings,
      deltas
    );

    // Clamp stats & keep personalFinances.cash 1:1 synchronized after multi-layer propagation
    CharacterEngine.clampStats(character.stats, ageYears, character.awakened);
    if (state.personalFinances) {
      state.personalFinances.cash = character.stats.money;
    }

    // Record into StoryMemory MajorLifeEvents & CompletedChains
    if (state.storyMemory) {
      state.storyMemory.majorLifeEvents.unshift({
        id: `mle_${state.tick}_${eventId}`,
        eventId,
        title: eventTitle,
        choiceId: choice.id,
        choiceText: choice.text,
        outcomeText: renderedNarrative,
        tick: state.tick,
        ageYears,
        ageMonths,
        succeeded,
        impacts: [...deltas]
      });

      if (
        evDef?.chainId &&
        typeof evDef.chainStep === 'number' &&
        evDef.chainStep >= 3 &&
        !outcome.scheduleConsequence?.forcedEventId &&
        !state.storyMemory.completedChains.includes(evDef.chainId)
      ) {
        state.storyMemory.completedChains.push(evDef.chainId);
      }
    }

    // Phase 5: Notify MainStoryDirector if this event is a Story Node, or record Causal Consequence
    const storyNode = getStoryNodeById(eventId);
    if (storyNode) {
      MainStoryDirector.onPlayerResolvedStoryChoice(
        state,
        eventId,
        choice.id,
        choice.text,
        renderedNarrative,
        deltas
      );
    } else if (
      (outcome.setFlags && outcome.setFlags.length > 0) ||
      outcome.worldChanges ||
      outcome.npcEffects ||
      outcome.scheduleConsequence ||
      resolvedTargetNpc
    ) {
      const affectedSystems: ('NPC' | 'FACTION' | 'WORLD' | 'CRISIS' | 'MAIN_STORY' | 'PLAYER')[] = ['PLAYER'];
      if (outcome.npcEffects || resolvedTargetNpc) affectedSystems.push('NPC');
      if (outcome.worldChanges) affectedSystems.push('WORLD');
      if (outcome.scheduleConsequence) affectedSystems.push('MAIN_STORY');

      MainStoryDirector.recordCausalConsequence(state, {
        causeEventId: eventId,
        causeActorId: 'player',
        causeActorName: character.name,
        actionSummary: `${eventTitle}: ${choice.text}`,
        targetIds: [
          ...(resolvedTargetNpc ? [resolvedTargetNpc.id] : []),
          ...(outcome.scheduleConsequence?.forcedEventId
            ? [outcome.scheduleConsequence.forcedEventId]
            : [])
        ],
        affectedSystems,
        effects: {
          immediate: renderedNarrative,
          midTerm: outcome.scheduleConsequence?.description,
          worldLevel: outcome.worldChanges ? 'ส่งผลต่อดัชนีมหภาคของโลก' : undefined,
          stateDeltaSummary: [...deltas]
        },
        createdMonth: state.tick,
        effectiveMonth: outcome.scheduleConsequence
          ? state.tick + outcome.scheduleConsequence.delayMonths
          : state.tick,
        resolvedMonth: outcome.scheduleConsequence ? undefined : state.tick,
        status: outcome.scheduleConsequence ? 'PENDING' : 'RESOLVED',
        relatedStoryArcId: evDef?.chainId,
        isKnownToPlayer: true
      });
    }

    // Phase 6.5: Register Open Story Thread if this choice schedules a future follow-up or consequence
    if (state.pendingEvent) {
      ContextualRealismEngine.registerStoryThreadFromChoice(
        state,
        state.pendingEvent,
        choice,
        succeeded
      );
    }

    // Phase 6.5: Record EventResolutionRecord & update StoryDiagnosticTrace
    if (state.eventResolutionHistory) {
      state.eventResolutionHistory.unshift({
        instanceId: state.pendingEvent?.instanceId || `evinst_${state.tick}_${eventId}`,
        tick: state.tick,
        ageMonths: character.ageMonths,
        eventId,
        eventTitle,
        choiceId: choice.id,
        choiceText: choice.text,
        succeeded,
        outcomeSummary: renderedNarrative,
        location: state.playerLocation || state.world.primaryCityName,
        targetNpcId: resolvedTargetNpc?.id,
      });
      if (state.eventResolutionHistory.length > 100) {
        state.eventResolutionHistory = state.eventResolutionHistory.slice(0, 100);
      }
    }

    const latestTrace = state.storyDiagnostics?.find(
      (d) => d.eventId === eventId && d.tick === state.tick
    );
    if (latestTrace) {
      latestTrace.outcomeCalculation = {
        choiceId: choice.id,
        roll: Math.round(roll),
        chance: successChance,
        succeeded,
      };
      latestTrace.consequencesCreated = [...deltas];
    }

    // Phase 8.5: Record Choice Behavior Tendencies & Power History
    AdaptiveLifeEngine.recordChoiceBehaviorAndPowerHistory(
      state,
      eventId,
      eventTitle,
      choice,
      succeeded,
      prevPowerVM
    );

    return {
      succeeded,
      narrativeText: renderedNarrative,
      deltas,
      structuredLayers
    };
  }
}
