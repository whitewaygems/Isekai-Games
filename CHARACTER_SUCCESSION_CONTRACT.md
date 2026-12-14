# CHARACTER SUCCESSION CONTRACT
**Project**: ONE LIFE, TWO WORLDS (`ชีวิตเดียว สองโลก`)  
**Engine**: Dynasty Engine 3.0 (`DynastyEngine3.transferPlayerControl3`)

---

## 1. Preconditions (Hard Gate)
A character control transfer (`DynTransferPlayerControl3`) MUST succeed **if and only if**:
1. **Predecessor Is Dead**: Active player `character.alive === false` and a `CharacterDeathRecord3` exists. Transfers while alive are strictly rejected (`TEST 11`, `SLICE 01`).
2. **Valid Session Token**: If `sessionId` is supplied, it must match `dyn.activeSessionId` and must not appear in `dyn.invalidatedSessionIds` (`TEST 80`, `MASS_CORE_04`).
3. **Idempotent Command Replay**: Re-submitting an already committed `commandId` returns `{ success: true, idempotentReplay: true }` with zero duplicate state mutations.
4. **Eligible Living Successor**: `evaluateSuccessorEligibility3` confirms:
   - Candidate exists in canonical world actors (`state.npcs`) and is alive (`alive === true`).
   - Candidate is connected via valid biological/adoptive parent-child lineage (including living grandchildren if an intermediate parent is deceased).
   - Unrelated NPCs, deceased NPCs, and non-descendant spouses are rejected (`TEST 13`, `TEST 16`, `TEST 17`).
   - **Never Fabricate Heirs**: If `0` candidates qualify, the dynasty enters `ENDED_NATURALLY` (`TEST 18`, `TEST 64`, `SLICE 10`).

---

## 2. Atomic Transfer Invariants
During `transferPlayerControl3`:
| Invariant | Enforcement |
| :--- | :--- |
| **World Month Delta === 0** | `state.tick` and `state.worldMonth` are NEVER modified (`MASS_CORE_04`: `250/250` zero delta). |
| **World Continuity** | `worldId`, civilization era, technologies, infrastructure, and global economy remain untouched (`TEST 60`, `TEST 61`). |
| **Existing Character State Preserved** | Successor keeps real `ageMonths`, `birthWorldMonth`, `locationId`, `careerName`, `stats.money` (+ settled inheritance), `awakened`, `blessingId`/`blessingOrPowerName`, `rank`, and `childrenIds`. |
| **Never Reroll Existing Power** | Adult successors (`ageMonths >= 144`) keep `age12MilestoneEvaluated = true`, `blessingEvaluated = true`, `awakeningEvaluated = true`, and are locked by `UltimatePowerEngine2`'s Never-Reroll Guard. |
| **Minor Successor Protection** | Pre-Age-12 minors (`ageMonths < 144`) keep `awakened = false`, `blessingId = undefined`, `awakeningAbilityId = undefined`, `awakeningStage = 'NOT_ELIGIBLE'`, `age12MilestoneEvaluated = false`, `rank = 'NONE'`, preserving authentic future Age 12 ceremonies. |
| **Zero Free Mastery / Skills** | `state.character.skills` is cleared (`[]`); ancestor skills/mastery are NEVER copied for free (`CASE C`). |
| **Zero Free Romance / Personal Trust** | Ancestor `RelationshipEdge3` `affection` and `trust` are NEVER transferred to successor (`TEST 54`, `CASE F`). |
| **Zero Free Private Memories** | Ancestor `CharacterLifeArchive3` exposes only `inWorldPublicKnowledgeOnlyTh` to in-world actors (`TEST 53`). |
| **Session Rotation** | Previous `activeSessionId` is appended to `invalidatedSessionIds` and replaced with a new deterministic session ID. |
| **Scheduler Never Auto-Resumes** | `playbackMode` is set to `'MANUAL'` and `wasAutoRunning = false` (`TEST 68`, `TEST 69`, `TEST 70`). Player must explicitly resume time. |

---

## 3. UI Preview Contract (`SuccessorPreview3`)
`buildSuccessorPreviews3` builds read-only preview cards for `SuccessorSelectionModal.tsx` showing:
- Name, generation number, relation to deceased (`relationToDeceasedTh`), real age (`ageYears`, `ageMonths`, `isMinor`), guardian name (for minors), known career, known location, safe power status (never leaks hidden pre-Age-12 potential), spouse/children counts, confirmed asset rights, and active obligations.
