# BUG REGISTER — PHASE 10.1 FULL INTEGRATION & CRITICAL BUG FIX
**Project:** ONE LIFE, TWO WORLDS — ชีวิตเดียว สองโลก  
**Phase:** Phase 10.1 — Full Integration & Critical Bug Fix  
**Status:** 100% RESOLVED & VERIFIED (`0` Open P0, `0` Open P1, `0` Open P2)

---

## 1. HISTORICAL CRITICAL BUG REGISTRY (`BUG_01` – `BUG_06`)

### `BUG_01` — ชื่อ NPC ซ้ำทุกคน หรือขาดชื่อภาษาไทยสมบูรณ์
- **Severity:** `P0`
- **System:** `WorldGenesisEngine` / `RelationshipEngine` / `NPCEntity`
- **Symptom:** NPC ในโลกเดียวกันมีชื่อซ้ำกัน หรือแสดงชื่อว่างเปล่า
- **Reproduction Steps:** สร้างโลกใหม่ 200 Seeds ต่อโลก (`isekai`, `hunter`) แล้วตรวจสอบ `npcs` ทั้งหมดใน `GameState`
- **Root Cause:** การสุ่มชื่อในรุ่นก่อนหน้าไม่ได้ตรวจสอบทะเบียนชื่อที่ใช้ไปแล้วในโลกเดียวกัน (`usedFullNames`)
- **Affected Files:** `src/engine/WorldGenesisEngine.ts`, `src/engine/RelationshipEngine.ts`
- **Exact Fix:** บังคับตรวจสอบทะเบียน `Set<string>` ของชื่อเต็มภาษาไทย (`name`) และรหัส `id` ไม่ให้ซ้ำกันในทุก Seed พร้อมสร้างชื่อสกุลตามสายตระกูลจริง
- **Regression Test Added:** `phase101FullIntegrationAndStressTests.ts` (`[1/15] BUG_01` และ `[4/15] 400 World Seeds NPC Identity Audit`)
- **Status:** `VERIFIED FIXED` (ตรวจสอบ 400 World Seeds = 0 ชื่อซ้ำ)

### `BUG_02` — Event เกิดผิดช่วงอายุ (ทารกหรือเด็กเล็กได้รับ Event ผู้ใหญ่/ทำงาน/แต่งงาน)
- **Severity:** `P0`
- **System:** `ContextualRealismEngine` / `EventEngine`
- **Symptom:** ตัวละครวัยทารกหรือวัยเด็กได้รับเหตุการณ์ของวัยผู้ใหญ่หรือการสมรส
- **Reproduction Steps:** จำลองตัวละครตั้งแต่อายุ 0 เดือน ถึง 744 เดือน และทดสอบเงื่อนไข `minAgeMonths` / `maxAgeMonths` ทุก Event
- **Root Cause:** การเทียบอายุในบาง Event ใช้ปีแทนเดือน หรือไม่ได้ผ่านตัวกรอง `ContextualRealismEngine.validateEventConsistency`
- **Affected Files:** `src/engine/ContextualRealismEngine.ts`, `src/engine/EventEngine.ts`
- **Exact Fix:** บังคับคำนวณ `getEffectiveMinAgeMonths` และ `getEffectiveMaxAgeMonths` บนหน่วยเดือน (`ageMonths`) เดียวกันทั้งหมด และบล็อก Event แต่งงาน/ทำงานผู้ใหญ่เมื่อ `ageMonths < 144` หรือ `< 180`
- **Regression Test Added:** `phase101FullIntegrationAndStressTests.ts` (`[1/15] BUG_02` และ `[5/15] Age Matrix 15,786 checks`)
- **Status:** `VERIFIED FIXED`

### `BUG_03` — Hunter ตื่นรู้แล้วแต่ไม่มีพลังตื่นรู้ (`powerDefinitionId` ว่างเปล่า)
- **Severity:** `P0`
- **System:** `Phase87AwakeningAndSkillEngine`
- **Symptom:** ตัวละครโลกฮันเตอร์มีสถานะ `awakened = true` แต่ไม่มี `powerDefinitionId` หรือสกิลเริ่มต้น
- **Reproduction Steps:** เปิด First Gate ที่เดือน 144 แล้วกระตุ้น `activateAwakening`
- **Root Cause:** บางเส้นทางการปลุกพลังตั้งค่าเฉพาะ flag `awakened = true` โดยไม่ผูก `powerDefinitionId` จาก `POWER_DEFINITIONS`
- **Affected Files:** `src/engine/Phase87AwakeningAndSkillEngine.ts`
- **Exact Fix:** บังคับให้ `activateAwakening` และ `ensureAwakeningConsistency` กำหนด `powerDefinitionId`, `awakeningStage = 'AWAKENED'`, และสกิลเริ่มต้นเสมอ
- **Regression Test Added:** `phase101FullIntegrationAndStressTests.ts` (`[1/15] BUG_03` และ `REG_25`)
- **Status:** `VERIFIED FIXED`

### `BUG_04` — Save ที่ลบแล้วกลับมาเอง หรือ Auto Save เก่าเขียนทับชีวิตใหม่
- **Severity:** `P0`
- **System:** `Phase88SaveAndSettingsEngine`
- **Symptom:** ผู้เล่นลบเซฟในสล็อตแล้ว แต่เมื่อ Auto Save ทำงานหรือเปลี่ยนเดือน ข้อมูลเซฟเก่ากลับมาเขียนทับสล็อตที่ลบไปแล้ว
- **Reproduction Steps:** บันทึกสล็อต 1 -> ลบสล็อต 1 (`deleteSlotTransaction(1)`) -> ยิง `saveToSlotWithResult` แบบ Auto Save ด้วย `commitToken` เดิม
- **Root Cause:** Auto Save ในหน่วยความจำถือ `commitToken` ของเซสชันเก่าและเขียนลง `localStorage` โดยไม่ตรวจ Tombstone และ `slotGeneration`
- **Affected Files:** `src/engine/Phase88SaveAndSettingsEngine.ts`
- **Exact Fix:** ใช้ระบบ Tombstone (`DELETED_TOMBSTONE`), เพิ่มเลข `slotGeneration`, และตรวจสอบ `isSessionTokenCurrent(commitToken)` ทุกครั้งก่อนบันทึก หาก Token เป็นของเซสชันที่ถูกลบหรือหมดอายุจะถูกปฏิเสธทันที
- **Regression Test Added:** `phase101FullIntegrationAndStressTests.ts` (`[1/15] BUG_04` และ `[11/15] SAVE TEST 08..16`)
- **Status:** `VERIFIED FIXED`

### `BUG_05` — First Gate เกิดซ้ำหลังเปลี่ยนรุ่น (Generational Transfer)
- **Severity:** `P0`
- **System:** `Phase97GenerationalEngine` / `ContextualRealismEngine`
- **Symptom:** เมื่อโอนการควบคุมไปยังลูกหรือหลานในโลก Hunter ที่มีอายุต่ำกว่า 12 ปี เมื่อทายาทอายุครบ 12 ปี เหตุการณ์ First Gate (`hunter_milestone_age12`) เกิดซ้ำอีกครั้ง
- **Reproduction Steps:** เล่นโลก Hunter จนผ่านเดือนที่ 144 (`firstGateOpened = true`) -> ตัวละครเสียชีวิต -> โอนให้ทายาทอายุ 6 ปี -> เล่นต่อจนทายาทอายุ 12 ปี
- **Root Cause:** การรีเซ็ต `completedUniqueEvents` สำหรับทายาทรุ่นใหม่ไม่ได้คงค่า `hunter_milestone_age12` ไว้เมื่อ `world.firstGateOpened === true`
- **Affected Files:** `src/engine/Phase97GenerationalEngine.ts`
- **Exact Fix:** คงสถานะ `world.firstGateOpened = true` และล็อก `hunter_milestone_age12` ใน `completedUniqueEvents` ตลอดประวัติศาสตร์ของโลกนั้น ในขณะที่อนุญาตให้ทายาทรับเหตุการณ์ประเมินพลังวัย 12 ปีของรุ่นหลังได้ตามปกติ
- **Regression Test Added:** `phase101FullIntegrationAndStressTests.ts` (`[1/15] BUG_05`)
- **Status:** `VERIFIED FIXED`

### `BUG_06` — มรดกถูกแจกซ้ำเมื่อฟังก์ชันจัดการการตายถูกเรียกซ้ำ
- **Severity:** `P0`
- **System:** `Phase97GenerationalEngine`
- **Symptom:** เงินมรดกและทรัพย์สินถูกโอนให้ทายาทซ้ำหลายรอบหากเกิดการเรียก `resolveDeathOnce` ซ้ำในเดือนที่เสียชีวิต
- **Reproduction Steps:** ให้ตัวละครที่มีทรัพย์สินและทายาทเสียชีวิต แล้วเรียก `Phase97GenerationalEngine.resolveDeathOnce(state)` ซ้ำ 2 ครั้งติดต่อกัน
- **Root Cause:** ขาดตัวล็อก Idempotency ต่อ `lifeId` ในการชำระบัญชีมรดก
- **Affected Files:** `src/engine/Phase97GenerationalEngine.ts`
- **Exact Fix:** บันทึก `executedAtDeath` และ `lastDeathSummaryRecord` ผูกกับ `lifeId` พร้อมตรวจสอบกฎอนุรักษ์มูลค่าทรัพย์สิน (`conservationVerified === true`) ทำให้การเรียกซ้ำคืนค่าผลลัพธ์เดิมทันทีโดยไม่แจกมรดกซ้ำ
- **Regression Test Added:** `phase101FullIntegrationAndStressTests.ts` (`[1/15] BUG_06` และ `REG_30`)
- **Status:** `VERIFIED FIXED`

---

## 2. NEWLY DISCOVERED & FIXED BUGS IN PHASE 10.1 (`BUG-101-01` – `BUG-101-08`)

### `BUG-101-01` — การเสียชีวิตจาก Event Choice หรือการสำรวจ Dungeon/Gate ข้ามขั้นตอน `resolveDeathOnce`
- **Severity:** `P1`
- **System:** `GameEngine` (`selectEventChoice`, `launchDungeonOrGateExpedition`)
- **Symptom:** เมื่อตัวละครเสียชีวิต (`hp <= 0`) ทันทีจากการเลือกตัวเลือกใน Event หรือจากการสำรวจดันเจี้ยน/เกต เกมตั้งค่า `status = 'DEAD'` โดยไม่เรียก `Phase97GenerationalEngine.resolveDeathOnce(this.state)` ส่งผลให้การแบ่งมรดก (`executedAtDeath`) ไม่ถูกคำนวณทันที และสถานะ `phase10.autoPlayStatus` ไม่เปลี่ยนเป็น `'ENDED'`
- **Reproduction Steps:** ให้ตัวละครที่มีทายาทเลือกตัวเลือกใน Event ที่ลด HP จนเหลือ `0` แล้วตรวจ `lastDeathSummaryRecord`, `generationHistory`, และ `phase10.autoPlayStatus`
- **Root Cause:** `GameEngine.selectEventChoice` และ `GameEngine.launchDungeonOrGateExpedition` มีโค้ดจัดการการตายแยกต่างหากจาก `advanceOneMonth`
- **Affected Files:** `src/engine/GameEngine.ts`
- **Exact Fix:** รวมศูนย์การจัดการการตายทุกเส้นทางใน `GameEngine.ts` ให้เรียก `Phase97GenerationalEngine.resolveDeathOnce(this.state)` และ `Phase10NextGenEngine.transitionAutoPlayStatus(this.state, 'ENDED')` เสมอ
- **Regression Test Added:** `phase101FullIntegrationAndStressTests.ts` (`[1/15] BUG-101-01`)
- **Status:** `VERIFIED FIXED`

### `BUG-101-02` — การซื้ออุปกรณ์ร้านค้า (`buyShopEquipment`) และการสอบเลื่อนแรงก์ (`takeRankPromotionExam`) ทำให้ `stats.money` กับ `personalFinances.cash` ไม่ตรงกันชั่วคราว
- **Severity:** `P1`
- **System:** `GameEngine` / `Phase10NextGenEngine`
- **Symptom:** หลังเรียก `buyShopEquipment` หรือ `takeRankPromotionExam` ค่า `character.stats.money` ถูกหักแต่ `personalFinances.cash` ยังเป็นค่าเดิมจนกว่าจะเปลี่ยนเดือน ทำให้เกิด Money Split-Brain
- **Reproduction Steps:** เรียก `shopEngine.buyShopEquipment('eq_hunter_dagger')` หรือ `shopEngine.takeRankPromotionExam()` แล้วตรวจ `validateEngineStateInvariants` ทันทีโดยไม่กดข้ามเดือน
- **Root Cause:** ฟังก์ชันทั้งสองแก้ไข `this.state.character.stats.money` โดยตรงโดยไม่ผ่าน `recordAtomicTransaction` และ `syncCanonicalGameState`
- **Affected Files:** `src/engine/GameEngine.ts`
- **Exact Fix:** เปลี่ยนไปใช้ `Phase10NextGenEngine.recordAtomicTransaction` และ `Phase10NextGenEngine.syncCanonicalGameState(this.state, { preferMoneyFrom: 'stats' })` ในทั้งสองฟังก์ชัน
- **Regression Test Added:** `phase101FullIntegrationAndStressTests.ts` (`[1/15] BUG-101-02`)
- **Status:** `VERIFIED FIXED`

### `BUG-101-03` — Auto Play เดินเวลาต่อในพื้นหลังเมื่อผู้เล่นสลับแท็บเบราว์เซอร์หรือพับหน้าจอมือถือ (`document.visibilityState === 'hidden'`)
- **Severity:** `P1`
- **System:** `App.tsx` (Auto Play Timer Loop)
- **Symptom:** เมื่อเปิด Auto Play ทิ้งไว้แล้วสลับไปแท็บอื่นหรือพับแอปบนมือถือ ตัวจับเวลา `setInterval` ยังคงเรียกเดินเดือนไปเรื่อยๆ โดยผู้เล่นไม่เห็นหน้าจอ
- **Reproduction Steps:** เปิด Auto Play แล้วจำลองสถานะ `document.visibilityState === 'hidden'`
- **Root Cause:** `setInterval` ของเวลาเล่นและ Auto Play ใน `src/App.tsx` ไม่ได้ตรวจสอบ `document.visibilityState`
- **Affected Files:** `src/App.tsx`
- **Exact Fix:** เพิ่มการ์ด `if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;` ในลูป `setInterval` ทั้งสองจุดใน `src/App.tsx`
- **Regression Test Added:** `phase101FullIntegrationAndStressTests.ts` (`[1/15] BUG-101-03` และ `[3/15] TEST 10`)
- **Status:** `VERIFIED FIXED`

### `BUG-101-04` — ความสัมพันธ์ส่วนตัวและศัตรูคู่แค้น (`affection`, `trust`, `isRival`, `rivalIds`) ของรุ่นพ่อแม่รั่วไหลไปยังทายาทที่ไม่เคยรู้จัก NPC เหล่านั้น
- **Severity:** `P1`
- **System:** `Phase97GenerationalEngine` (`rebindWorldRelationshipsForSuccessor`)
- **Symptom:** เมื่อโอนการควบคุมไปยังทายาท (เช่น ลูกวัย 6 ขวบ) เพื่อนสนิทและคู่แค้นส่วนตัวของรุ่นพ่อแม่ที่ไม่มี `socialLink` กับลูก ยังคงมีค่า `affection = 88`, `knownToPlayer = true`, และ `isRival = true` เหมือนเป็นเพื่อนหรือศัตรูของลูกตั้งแต่วันแรก
- **Reproduction Steps:** สร้างเพื่อน/คู่แค้นในรุ่นที่ 1 (`affection = 88`, `isRival = true`) -> โอนการควบคุมให้ทายาทวัย 6 ปีที่ไม่มี `socialLink` กับ NPC ดังกล่าว -> ตรวจค่า `knownToPlayer` และ `rivalIds`
- **Root Cause:** `rebindWorldRelationshipsForSuccessor` ไม่ได้รีเซ็ต `knownToPlayer`, `isRival`, และคะแนนความสัมพันธ์ของ NPC นอกครอบครัวที่ไม่มี `socialLink` กับผู้สืบทอด
- **Affected Files:** `src/engine/Phase97GenerationalEngine.ts`
- **Exact Fix:** รีเซ็ต NPC นอกสายครอบครัว/อาจารย์ที่ไม่มี `socialLink` กับทายาทให้ `knownToPlayer = false`, `isRival = false`, คะแนนความสัมพันธ์กลับสู่ค่ากลางคนแปลกหน้า และคำนวณ `state.rivalIds` ใหม่เฉพาะคู่ปรับที่ทายาทรู้จักจริงเท่านั้น
- **Regression Test Added:** `phase101FullIntegrationAndStressTests.ts` (`[1/15] BUG-101-04`)
- **Status:** `VERIFIED FIXED`

### `BUG-101-05` — NPC ระดับ `tier === 1` ที่ทายาทไม่รู้จัก (`knownToPlayer === false`) ยังคงแสดงใน `socialConnections` ของทายาท
- **Severity:** `P1`
- **System:** `Phase6LifeEngine` (`syncSocialConnections`)
- **Symptom:** แม้ `knownToPlayer` จะเป็น `false` สำหรับเพื่อนเก่าของรุ่นพ่อแม่ แต่เนื่องจาก NPC เหล่านั้นมี `tier === 1` ฟังก์ชัน `syncSocialConnections` จึงยังดึงเข้าสู่หน้าต่างเครือข่ายสังคมของทายาท
- **Reproduction Steps:** เรียก `Phase6LifeEngine.syncSocialConnections(state)` หลังเปลี่ยนรุ่นเมื่อมี NPC `tier === 1` ที่ `knownToPlayer === false`
- **Root Cause:** เงื่อนไขเดิมใน `Phase6LifeEngine.ts` เขียนไว้ว่า `if (!npc.knownToPlayer && npc.tier === 2) continue;` ทำให้ข้ามเฉพาะ Tier 2 แต่ไม่ข้าม Tier 1
- **Affected Files:** `src/engine/Phase6LifeEngine.ts`
- **Exact Fix:** แก้เงื่อนไขให้ตรวจสอบ `if (!isFamilyOrMentor && !npc.knownToPlayer) continue;` สำหรับทุก Tier
- **Regression Test Added:** `phase101FullIntegrationAndStressTests.ts` (`[1/15] BUG-101-05`)
- **Status:** `VERIFIED FIXED`

### `BUG-101-06` — ทายาทวัยเยาว์ไม่ได้รับ Event Milestone วัย 12 ปี และ 15 ปี เพราะ `completedUniqueEvents` ของรุ่นพ่อแม่ไม่ถูกรีเซ็ต
- **Severity:** `P1`
- **System:** `Phase97GenerationalEngine` (`executeAtomicSuccessorTransfer`)
- **Symptom:** เมื่อเปลี่ยนรุ่นไปยังลูกหรือหลานที่มีอายุน้อยกว่า 12 ปี ทายาทไม่ได้รับเหตุการณ์สำคัญวัย 12 ปี (`isekai_milestone_age12`) และวัย 15 ปี (`isekai_milestone_age15` / `hunter_milestone_age15`) รวมถึงเหตุการณ์ `uniqueOncePerLife` ในวัยเด็ก
- **Reproduction Steps:** เล่นรุ่นที่ 1 จนผ่านอายุ 15 ปี -> โอนการควบคุมให้ทายาทวัย 6 ปี -> ตรวจ `completedUniqueEvents`
- **Root Cause:** `executeAtomicSuccessorTransfer` คัดลอก `completedUniqueEvents` ทั้งหมดของรุ่นก่อนมาโดยไม่แยกแยะระหว่าง World-Once Event (`hunter_milestone_age12` หลังเกตแรกเปิด) กับ Character-Once Event
- **Affected Files:** `src/engine/Phase97GenerationalEngine.ts`
- **Exact Fix:** รีเซ็ต `completedUniqueEvents` และ `eventCooldowns` เมื่อเริ่มชีวิตของทายาท โดยคงไว้เฉพาะ `hunter_milestone_age12` (เมื่อ `firstGateOpened === true`) และ Milestone ที่ทายาทมีอายุผ่านเกณฑ์มาแล้วเท่านั้น
- **Regression Test Added:** `phase101FullIntegrationAndStressTests.ts` (`[1/15] BUG-101-06`)
- **Status:** `VERIFIED FIXED`

### `BUG-101-07` — ปมเนื้อเรื่องส่วนตัว (`openStoryThreads`) ของรุ่นก่อนและปมที่เลยช่วงอายุสูงสุด (`maxAgeMonths`) ค้างอยู่ในสถานะ `OPEN`
- **Severity:** `P1`
- **System:** `Phase97GenerationalEngine` & `ContextualRealismEngine`
- **Symptom:** ปมเนื้อเรื่องส่วนตัวของรุ่นพ่อแม่ (`career`, `relationship`, `promise`, `investigation`, `debt`) ค้างอยู่ในรุ่นลูก และปมเนื้อเรื่องวัยเด็กที่มี `followUpEventId` จำกัดอายุสูงสุดยังคงมีสถานะ `OPEN` แม้ตัวละครจะโตเป็นผู้ใหญ่แล้ว
- **Reproduction Steps:** สร้าง `openStoryThread` หมวด `career` ในรุ่นที่ 1 แล้วโอนรุ่น และสร้าง `openStoryThread` ที่มี `followUpEventId` เป็น Event วัยเด็ก (`maxAgeMonths <= 132`) เมื่อตัวละครอายุ 30 ปี แล้วเรียก `processOpenStoryThreads`
- **Root Cause:** `executeAtomicSuccessorTransfer` ไม่ได้ปิดปมเนื้อเรื่องเฉพาะบุคคลของรุ่นก่อน และ `processOpenStoryThreads` ไม่ได้ตรวจสอบ `ageMonths > getEffectiveMaxAgeMonths(followUpDef)`
- **Affected Files:** `src/engine/Phase97GenerationalEngine.ts`, `src/engine/ContextualRealismEngine.ts`
- **Exact Fix:** ปิดปมเนื้อเรื่องส่วนตัวของรุ่นก่อนเป็น `'CANCELLED'` เมื่อเปลี่ยนรุ่น (ยกเว้นปมระดับตระกูล/โลก `'guild'`, `'crisis'`, `'business'`) และเปลี่ยนสถานะปมเนื้อเรื่องที่ตัวละครอายุเกิน `maxAgeMonths` ของ `followUpEventId` เป็น `'EXPIRED'` ทันที
- **Regression Test Added:** `phase101FullIntegrationAndStressTests.ts` (`[1/15] BUG-101-07` และ `[10/15] Story Thread Expiration`)
- **Status:** `VERIFIED FIXED`

### `BUG-101-08` — การเรียก `migrateSaveData` ระหว่าง Save/Load ในเดือนที่ `tick % 6 === 0` ทำให้ `skillMasteryMap` ของ NPC ทุกคนเพิ่มขึ้นฟรี `+3` (ทำลาย Deterministic Replay)
- **Severity:** `P1`
- **System:** `Phase87AwakeningAndSkillEngine` (`ensureAndSimulateNpcSkills`) & `LifeSimulationEngine`
- **Symptom:** หากผู้เล่นบันทึกเกมหรือโหลดเกมในเดือนที่ `tick` หารด้วย 6 ลงตัว (`tick = 6, 12, 18, ...`) ค่าความชำนาญสกิล (`skillMasteryMap`) ของ NPC ที่มีชีวิตทุกคนจะเพิ่มขึ้น `+3` ทุกครั้งที่เรียก `migrateSaveData` ทำให้ผลลัพธ์หลัง Save/Load คลาดเคลื่อนจากการเล่นต่อเนื่อง (Continuous Play)
- **Reproduction Steps:** เล่นจนถึง `tick = 6` -> คำนวณ `computeCanonicalReplayFingerprint(state)` -> เรียก `GameEngine.migrateSaveData` (หรือ Save แล้ว Load) -> เปรียบเทียบ Fingerprint
- **Root Cause:** `ensureAndSimulateNpcSkills(state)` ผูกการฝึกซ้อมรายเดือนของ NPC (`if (state.tick > 0 && state.tick % 6 === 0)`) ไว้ในฟังก์ชันเดียวกับการ Normalize ข้อมูลเซฟ
- **Affected Files:** `src/engine/Phase87AwakeningAndSkillEngine.ts`, `src/engine/LifeSimulationEngine.ts`
- **Exact Fix:** เพิ่มพารามิเตอร์ `simulateTrainingTick = false` ให้ `ensureAndSimulateNpcSkills(state, simulateTrainingTick = false)` โดยส่งค่า `true` เฉพาะใน `LifeSimulationEngine.processOneMonthTick` เท่านั้น ส่วนการเรียกจาก `migrateSaveData` จะ Normalize ข้อมูลโดยไม่บวกค่า Mastery ซ้ำ
- **Regression Test Added:** `phase101FullIntegrationAndStressTests.ts` (`[1/15] BUG-101-08` และ `[12/15] Deterministic Replay Equivalence`)
- **Status:** `VERIFIED FIXED`
