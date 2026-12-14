# NPC BEHAVIOR ARCHITECTURE — PHASE 11.1 (`ONE LIFE, TWO WORLDS`)

**Architecture Version**: `Engine 2.0 + NPC Cognition 2.1.0` (`ENGINE_2_SAVE_SCHEMA_VERSION = '11.1.0'`)  
**Runtime AI APIs**: **None (0)** — 100% deterministic local simulation inside `SimulationKernel2`.  
**Single-Engine Invariant**: Zero duplicate kernels, zero duplicate world clocks, zero duplicate action systems, zero direct NPC popup bypasses.

---

## 1. Architectural Integration Inside Living World Engine 2.0

Phase 11.1 extends the existing `src/engine2/` architecture cleanly without duplicating any Phase 11 core service:

| Core Engine 2.0 Layer | Role in Phase 11.1 | File |
|---|---|---|
| Single Authoritative Kernel | Owns World Clock (`tick === worldMonth`), Multi-Stream RNG sync (`syncMultiRngWithState`), Command Dispatch, Transaction Rollback, Safe Save Migration (`11.0.0 -> 11.1.0`) | `src/engine2/core/SimulationKernel.ts` |
| Normalized Entity Registry 2.0 | Stable NPC IDs, permanent tombstones (`retiredIds`), spatial indexing, sparse NPC-to-NPC social edge links | `src/engine2/core/EntityRegistry.ts` |
| Universal Action System | Shared 100-unit monthly capacity model (Zero Fatigue Meter), atomic contested-resource reservation, executes all 120 Phase 11.1 NPC Actions + 10 legacy actions via 4 new real handlers (`handler_household`, `handler_mentor`, `handler_apply_career`, `handler_invent_skill`) | `src/engine2/actions/UniversalActionSystem.ts` |
| Personality, Values, Needs, Emotion & Interest Layer | 14-dimension Personality 2.0, 24 Archetypes, bounded development (`[-2,+2]`/event, `[-15,+15]` lifetime), 16 Personal Values, 12 Dynamic Needs, 10 Contextual Emotions with monthly baseline decay, 14 Interests, Lifestyle derivation, qualitative Thai observable descriptors | `src/engine2/cognition/NpcPersonalityAndEmotion.ts` |
| Social, Epistemic, Memory, Learning, Initiative & Story Layer | 3-Layer Epistemic propagation (access rights, anti-loop, rumor->belief only, hidden-fact blocking), Structured Memory 2.0 + Indexed Salience Retrieval + anti-fake-shared-memory guard + protected `COMMITMENT`/`IDENTITY` retention, Bounded Experience Learning (`[-12,+12]` utility bias, `[-15,+15]` risk calibration), Sparse NPC-to-NPC Social Graph, Meaningful Initiatives + Autonomous Replanning, Multi-Actor Negotiation, Autonomous Personal Stories 2.0 (anti-repetition), Death & Legacy cleanup | `src/engine2/cognition/NpcSocialAndInitiativeEngine.ts` |
| NPC Cognition Engine 2.1 | Monthly LOD-budgeted 8-stage cognition loop, Normalized Multi-Factor Utility Scoring, Bounded GOAP (`60` Planning Strategies, `72` Life Aspirations), Switching Cost & Material-Change Replanning, Read-Only Observable Player View (`buildObservableNpcProfile`), Developer-only Cognition Debugger (`buildNpcCognitionDebugSnapshot`), Invariant Validator | `src/engine2/cognition/NpcCognitionEngine2.ts` |
| Game Director 2.0 | Single gatekeeper for player-facing events; arbitrates NPC Initiatives via `arbitrateNpcInitiatives` through `arbitratePlayerEventCandidate(..., 'OPPORTUNITY')` with strict Childhood Protection (`ageMonths < 144` blocked) | `src/engine2/narrative/GameDirector2.ts` |
| NPC Behavior Content Pack | Data-driven catalog of 14 Interests, 24 Archetypes, 72 Aspirations, 120 Actions, 60 Planning Strategies, 40 Social Initiatives, 48 Personal Story Archetypes + strict static validator `validateNpcBehaviorContentPack()` | `src/engine2/packs/NpcBehaviorContentPack.ts` |

---

## 2. 8-Stage Monthly NPC Cognitive Cycle

Executed strictly inside `SimulationKernel2.advanceMonth()` under `SimulationBudgetManager` LOD caps (`DETAILED` and `STANDARD` batches per tick; `ARCHIVED` dead NPCs never execute):

```
1. PERCEIVE & DECAY
   - Enforce Age-12 protection (npc.ageMonths < 144 => awakened = false)
   - Pre-allocate active Commitment monthly capacity costs (max 20/commitment)
   - Decay temporary emotions toward baseline (decayEmotionsMonthly)
   - Evolve Interests across life stages (evolveInterestsForLifeStage)
   - Derive current Lifestyle (BALANCED_CITIZEN, SCHOLAR_RESEARCHER, ADVENTURER_FIGHTER,
     SOCIAL_DIPLOMAT, MERCHANT_BUILDER, FAMILY_CARETAKER, RETIRED_MENTOR, YOUTH_LEARNER)
   - Record verified local observation (LOCAL_COST_INDEX)

2. EVALUATE NEEDS & HIERARCHICAL GOALS
   - Compute 12 Dynamic Needs (physicalWellbeing, financialStability, careerProgress,
     knowledge, competence, belonging, familyResponsibility, socialConnection,
     recognition, autonomy, purpose, security)
   - Maintain active hierarchical goal from 72 Life Aspirations (with adult/elder mastery
     fallback after pool exhaustion so adults never regress to youth goals)
   - Ensure active Bounded GOAP Plan from 60 Planning Strategies

3. MATERIAL-CHANGE DETECTION & STABILITY REPLANNING
   - Replan immediately only on material change: plan infeasibility (e.g., INSUFFICIENT_WEALTH,
     AGE_TOO_YOUNG), health emergency (<55 HP), or scheduled LOD review interval (3m DETAILED / 6m STANDARD)
   - Otherwise preserve current commitment via discipline-weighted Switching Cost (4..12 pts)

4. NORMALIZED MULTI-FACTOR UTILITY SCORING
   Utility(a) = GoalRelevance(0..30) + ValueAlignment(0..22) + CurrentNeed(0..28)
              + Personality&InterestBenefit(5..23) + BoundedLearningBias(-12..+12)
              + RelevantMemoryBonus(0..3) + DeterministicIndividualTieBreak(0..2.5)
              - ResourceCost(0..20) - FamilyProtectedPerceivedRisk - TimeCost(0..6)
              - SwitchingCost(0..12)

5. RESERVE & ACT (UNIVERSAL ACTION SYSTEM)
   - Validate age, awakening, First Gate, wealth, capacity, and contested resource lock
   - Debit real money/capacity; mutate real stats, career, invented skills, or relationships
   - Record high-impact causal consequences in CausalHistoryEngine

6. OBSERVE, LEARN & ADVANCE GOAP PLAN
   - Record bounded experience learning (utilityBiasByCategory in [-12,+12], riskCalibrationDelta in [-15,+15])
   - Advance activeGoal progress (+9 DETAILED / +7 STANDARD) when executing a matching or planned step
   - Advance GOAP step sequentially; on completion record ACHIEVEMENT memory, pride appraisal,
     bounded +1 personality development, NpcGoalCompleted bus event, and compact completed history

7. SPARSE SOCIAL GRAPH, INITIATIVES & PERSONAL STORIES 2.0
   - Advance bounded sparse NPC-to-NPC links (max 8 links/NPC) for co-located NPCs
   - Generate meaningful NPC initiatives (only for knownToPlayer, age >= 144, non-spam cooldown)
   - Advance active autonomous Personal Stories 2.0 (max 12 active, 40 history cap, anti-archetype-repeat)

8. DEATH & LEGACY CLEANUP
   - Dead NPCs transition immediately to lodTier = 'ARCHIVED', active goals -> ABANDONED,
     active commitments -> CANCELLED, pending initiatives -> EXPIRED, active stories -> CANCELLED,
     reservedWealth = 0, and publish CharacterDied on DomainEventBus.
```

---

## 3. Epistemic Separation & Anti-Omniscience Guarantees

1. **World Truth vs Knowledge vs Belief**:
   - `knowledgeByOwnerId[npcId]`: verified facts obtained via direct experience, observation, or authorized transfer.
   - `beliefsByOwnerId[npcId]`: unverified rumors/speculation with `confidence` (`0..1`) and `isRumor: true`. Rumors **never** write to World Truth (`state.world`, `state.character`) and **never** qualify as verified knowledge.
2. **Forbidden Hidden Facts**:
   - `propagateInformation` hard-blocks `hidden_potential`, `future_main_story`, `secret_player_plan`, `unobserved_private_stat`, and `player_hidden_luck`.
3. **Spatial Constraint**:
   - `DIRECT_TALK` strictly rejects cross-city transfers (`DIFFERENT_LOCATION_FOR_DIRECT_TALK`).
4. **Anti-Fake-Shared-Memory**:
   - `recordStructuredMemory` rejects `SHARED_EXPERIENCE` involving the player whenever `!npc.knownToPlayer` (`FAKE_SHARED_MEMORY_BLOCKED_NEVER_MET_PLAYER`) and rejects any memory whose `actorIds` contain nonexistent entities (`NO_VALID_ACTORS`).
5. **Protected Memory Retention**:
   - Memory cap (`30` per NPC) evicts low-importance routine `EVENT` entries first and **never** evicts `COMMITMENT` or `IDENTITY` memories.

---

## 4. Player Observability Contract & Childhood Protection

- **Read-Only Observable Profile (`NpcCognitionEngine2.buildObservableNpcProfile`)**:
  - Wired into `src/components/NpcProfileModal.tsx`.
  - Computes qualitative Thai impressions, lifestyle label, mood impression, disclosed interests, disclosed goals, and known achievements strictly without mutating RNG or game state.
  - Exposes **zero raw numeric trait scores**, **zero hidden values**, and **zero unrevealed secrets**.
- **Developer Cognition Debugger (`NpcCognitionEngine2.buildNpcCognitionDebugSnapshot`)**:
  - Available solely through `GameEngine.getNpcCognitionDebugSnapshot(npcId)` for automated verification and developer inspection (never rendered in normal player UI).
- **Childhood Protection (`ageMonths < 144`)**:
  - `GameDirector2.arbitrateNpcInitiatives` returns `null` whenever `state.character.ageMonths < 144` or `state.pendingEvent !== null`.
  - Accepted initiatives are routed through `GameDirector2.arbitratePlayerEventCandidate(..., 'OPPORTUNITY', proposer)` so the single-active-popup invariant (`maxPopupsPerMonth <= 1`, `maxQueue = 0`) is never violated.

---

## 5. Determinism & Bounded-Memory Engineering

- **Multi-Stream RNG Binding**: `SimulationKernel2.syncMultiRngWithState` rebinds `this.multiRng` whenever `createNewLifeState` or `loadState` replaces `e2.rngStreams`.
- **Cultural Naming Determinism**: Fixed `CulturalNamingEngine.generateCulturalName` to derive `seq` deterministically from `wSeed` whenever `rng` or `worldSeed` is supplied, eliminating process-wide `autoSequenceCounter` leakage across identical-seed runs.
- **Bounded Long-Run Memory**:
  - `profile.goals`: retains all `ACTIVE` + last `12` completed/abandoned goals.
  - `profile.activePlans`: retains all `ACTIVE` + last `4` completed/cancelled plans.
  - `profile.structuredMemories`: capped at `30` (preserving `COMMITMENT` & `IDENTITY`).
  - `e2.npcPersonalStories2`: capped at `40` records (max `12` active).
  - `e2.npcInventedSkills`: capped at `60` records.
  - `npc.socialLinks`: capped at `8` sparse links per NPC.
