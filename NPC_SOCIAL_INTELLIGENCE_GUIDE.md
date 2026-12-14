# NPC SOCIAL INTELLIGENCE GUIDE — PHASE 11.8 (`Relationship Engine 3.0`)

## 1. Core Philosophy: Independent Individuals, Not Progress Bars
Every NPC in **ONE LIFE, TWO WORLDS** is modeled as an autonomous individual with personal boundaries, directional feelings, verifiable memories, and independent life trajectories:
- **Asymmetry**: `Edge(A -> B)` is completely separate from `Edge(B -> A)`. Player affection does not force NPC reciprocation.
- **No Wealth/Rank Coercion**: Player money, Hunter Rank, Isekai Blessing rarity, or repeated gifts NEVER guarantee romantic acceptance or bypass consent (`TEST 15`, `TEST 17`, `TEST 19`).
- **Single-Life Viability**: Players who set `SOLO_PERSONAL_TIME` or decline romance experience zero forced courtships and zero stat penalties (`TEST 37`, `668/668` solo lives preserved in mass simulation).

## 2. Deterministic NPC Decision Contract (`evaluateNpcProposalResponse`)
When an NPC receives a proposal (`ROMANTIC_DATING`, `COMMITTED_PARTNERSHIP`, `ENGAGEMENT`, `MARRIAGE`, or professional/mentorship proposals), `RelationshipEngine3` evaluates:
1. **Strict Age & Kin Eligibility**: Both actors must satisfy `ageMonths >= Math.max(216, speciesAdulthoodAgeMonths)` and have no direct close-family bond.
2. **Permanent Boundaries & Cooldowns**: Active `NO_ROMANCE` / `NO_CONTACT` boundaries or active decline/defer cooldowns (`12` / `6` months) immediately block repeat pressure.
3. **Personal Readiness**: `interestInRomance`, `interestInMarriage`, and active monogamous commitments are respected unconditionally.
4. **Unresolved Conflict Gate**: High unresolved conflict (`>= 35`) causes `DEFERRED` until addressed through real reconciliation.
5. **Multidimensional Readiness Score**: Weighted from directional `trust` (30%), `affection` (25%), `romanticInterest` (30%), and observable `contextualCompatibility` (15%) against proposal-tier minimum thresholds. Every decision logs a `SocialDecisionTrace3` explaining why the NPC accepted, deferred, or declined.

## 3. Contextual Compatibility & Information Visibility
- **Observable-Only Assessment**: `computeContextualCompatibility` uses only actual interaction history, trust, conflict, observable shared interests, and shared location — never hidden stats. Unmet pairs return `{ known: false, score: 50 }`.
- **Information Layers (`SocialInformationLayer3`)**: `CONFIRMED_FACT`, `PERSONAL_OBSERVATION`, `PUBLIC_INFORMATION`, `PRIVATE_INFORMATION`, `SECOND_HAND_INFORMATION`, and `UNVERIFIED_RUMOR`.
- **World Truth Separation**: Rumors affect only the specific recipient's belief/edge references (`knownInformationRefs`) and NEVER mutate canonical World Truth, Hunter Rank, First Gate status, or ownership (`TEST 21`, `CASE C`).

## 4. Emotional State vs. Stable Personality
- **Emotions (`CharacterEmotionalState3`)**: React immediately to real interactions, fulfilled/broken commitments, and conflicts (`disappointment`, `anxiety`, `sadness`, `joy`, `feelingSupported`), then decay smoothly toward baseline on subsequent monthly ticks.
- **Personality & Traits**: Never overwritten by single emotional events (`TEST 13`).

## 5. Anti-Grinding & Non-Punitive Maintenance
- **Diminishing Returns**: Repeated identical actions (especially `GIFT_EXCHANGE`) rapidly diminish in gain (`diminishingMultiplier` drops toward `0`) while continuing to deduct real money (`TEST 19`).
- **Non-Grindy Decay**: Close bonds (`attachment >= 60`) have extended grace windows (`>= 18` months) and gentle familiarity drift (`0.35` per quarter) so long-term friendships remain durable without monthly micromanagement (`TEST 50`).

## 6. Autonomous NPC Society
Every monthly tick, `runBoundedAutonomousNpcSocialStep` selects up to 2 co-located peer NPC pairs to interact, form friendships, develop consensual adult courtships/marriages, and form population-capped (`aliveNpcs < 48`) autonomous families — ensuring a living society that evolves independently of the player (`TEST 43`, `TEST 44`, `SLICE 09`).
