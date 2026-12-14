# PHASE 10.4 — FINAL POLISH & RELEASE CANDIDATE REPORT
## ONE LIFE, TWO WORLDS (ชีวิตเดียว สองโลก) — Version `1.0.0-rc.1`

---

## 1. PRE-RELEASE AUDIT SUMMARY
การตรวจสอบความสมบูรณ์ของระบบทั้งหมดก่อนออกรุ่น Release Candidate (`1.0.0-rc.1`) ยืนยันว่ากฎความสมจริงและสถาปัตยกรรมจาก Phase 1 ถึง Phase 10.3 ยังคงทำงานร่วมกันอย่างถูกต้อง:
- **Zero Pre-Age-12 Spoiler Leaks:** ตรวจสอบและปิดจุดรั่วไหลของชื่อพรศักดิ์สิทธิ์ (`blessingOrPowerName`), พรสวรรค์แฝง (`innateTalentName`), ระดับความหายาก (`rarity`) และระดับศักยภาพ (`potentialRank`) ก่อนตัวละครอายุครบ 12 ปี (`144 เดือน`) ในทุกหน้าจอและทุก ViewModel
- **Cultural Naming & Family Consistency:** ตรวจสอบว่าตัวละครและสมาชิกครอบครัวทุกคนใช้นามสกุลและลำดับการวางชื่อตรงตามโปรไฟล์วัฒนธรรม 100% และไม่มีอักษร CJK ปะปน
- **Hunter First Gate Rule:** ยืนยันว่าเหตุการณ์เกตและการตื่นพลังฮันเตอร์ใน World B จะไม่เกิดขึ้นก่อน `firstGateOpened === true` และตัวละครที่มีอายุต่ำกว่า 12 ปีจะไม่ตื่นพลังฮันเตอร์ในทุกกรณี
- **Single-Commit Monthly Pipeline & Save Isolation:** ยืนยันว่าการเดินเวลา 1 เดือนเพิ่มอายุและเวลาโลกเพียง `+1` ต่อ Tick และช่องเซฟทั้ง 3 ช่องแยกจากกันอย่างสมบูรณ์พร้อมป้องกันปัญหา Save Resurrection ด้วย `SaveCommitToken`

---

## 2. VISUAL IDENTITY & UI THEME POLISH
- **Dual-World Visual Atmosphere:**
  - **World A (`เกิดใหม่ในต่างโลก`):** โทนสีอบอุ่นคลาสสิก (`Warm Parchment / Royal Violet / Gold Accent`) สะท้อนบรรยากาศโลกแฟนตาซี อาณาจักร และพิธีศักดิ์สิทธิ์
  - **World B (`ชีวิตในยุคฮันเตอร์`):** โทนสีเข้มทันสมัย (`Deep Slate / Cyber Cyan / Gate Alert Accent`) ที่เปลี่ยนสถานะบรรยากาศจากยุคปัจจุบันก่อนเกตเปิด (`HUNTER_MODERN_PRE_GATE`) ไปสู่ยุคฮันเตอร์หลังเกตแรกเปิดออก (`HUNTER_POST_FIRST_GATE`)
- **Canonical Rarity & Risk Visual Tokens:** กำหนดโทเคนมาตรฐานใน `RARITY_VISUAL_TOKENS` (6 ระดับ: `COMMON ทั่วไป`, `UNCOMMON ไม่ธรรมดา`, `RARE หายาก`, `EPIC ล้ำค่า`, `LEGENDARY ตำนาน`, `MYTHIC มายา`) และ `RISK_VISUAL_TOKENS` โดยแสดงสัญลักษณ์คู่กับข้อความภาษาไทยเสมอ ไม่พึ่งพาสีเพียงอย่างเดียว

---

## 3. TYPOGRAPHY & THAI READABILITY IMPROVEMENTS
- ใช้ชุดฟอนต์ที่รองรับภาษาไทยอย่างชัดเจน พร้อมจัดลำดับขนาดตัวอักษร (`Heading`, `Subheading`, `Body`, `Caption`, `Monospace Numbers`) และความสูงบรรทัด (`leading-relaxed`) เพื่อให้อ่านเนื้อเรื่องภาษาไทยขนาดยาวได้อย่างสบายตา
- รองรับการปรับขนาดตัวอักษร 3 ระดับ (`ปกติ`, `ใหญ่`, `ใหญ่มาก`) จากหน้าตั้งค่า ซึ่งส่งผลต่อขนาดตัวอักษรในบันทึกเหตุการณ์และหน้าต่างเนื้อเรื่องทันที

---

## 4. MAIN MENU & FIRST-TIME PLAYER EXPERIENCE
- หน้าเมนูหลักแสดงชื่อเกม **`ชีวิตเดียว สองโลก — ONE LIFE, TWO WORLDS`** และป้ายรุ่น **`Release Candidate 1.0.0-rc.1`** อย่างชัดเจน
- ปุ่มหลักครบถ้วน: **เล่นต่อจากเซฟล่าสุด**, **เริ่มชีวิตใหม่**, **เลือกช่องเซฟ**, **บันทึกตำนานชีวิต**, **ความสำเร็จ (พร้อมตัวนับ X/60)**, **คู่มือการเล่นเบื้องต้น**, **ตั้งค่า** และ **รายงานปัญหา / ส่งความคิดเห็น**
- ปุ่ม **"เล่นต่อจากเซฟล่าสุด"** จะเปิดใช้งานเฉพาะเมื่อมีช่องเซฟที่สามารถเล่นต่อได้จริง (`ACTIVE` หรือ `PENDING_SUCCESSION`)

---

## 5. WORLD SELECTION & NEW GAME POLISH
- การ์ดเลือกโลกทั้งสองแสดงชื่อและคำอธิบายภาษาไทยชัดเจน:
  - **World A:** `เกิดใหม่ในต่างโลก` — *"เริ่มต้นชีวิตใหม่ในโลกแฟนตาซีแห่งเวทมนตร์ เผ่าพันธุ์ อาณาจักร และพิธีรับพรเมื่ออายุครบ 12 ปี"*
  - **World B:** `ชีวิตในยุคฮันเตอร์` — *"เริ่มต้นชีวิตในโลกยุคปัจจุบันก่อนการเปิดของเกตแห่งแรก และก้าวสู่ยุคของผู้ตื่นพลังและฮันเตอร์"*
- บทนำการเกิดใหม่ในต่างโลก (`IsekaiPrologueModal`) มีปุ่ม **"ข้ามบทนำ"** ที่ข้ามเข้าสู่ชีวิตวัยทารกได้ทันทีโดยไม่เปลี่ยน `World Seed` และไม่เปิดเผยชื่อพรหรือความหายากก่อนอายุ 12 ปี

---

## 6. BIRTH & MILESTONE PRESENTATION SYSTEM
- สร้างระบบ `MilestonePresentationPayload` และ `Phase104MilestonePresentationModal` สำหรับนำเสนอเหตุการณ์สำคัญในชีวิต:
  1. **การถือกำเนิด (`BIRTH`):** แสดงชื่อตัวละคร วัฒนธรรม ครอบครัว และภูมิลำเนา โดยไม่เปิดเผยพรหรือพลังแฝงก่อนวัยอันควร
  2. **พิธีรับพรและตรวจพรสวรรค์อายุ 12 ปี (`AGE_12_BLESSING_CEREMONY` / `TALENT_DISCOVERY`):** แสดงผลการค้นพบพรศักดิ์สิทธิ์ (หรือเส้นทางผู้ไร้พร) คู่กับความถนัดเฉพาะด้าน (`Talent Domain` และ `Talent Grade`)
  3. **การเปิดออกของเกตแห่งแรก (`FIRST_GATE`):** แสดงประกาศเหตุการณ์ระดับโลกใน World B เพียงครั้งเดียวต่อโลก (`worldId`)
  4. **การตื่นพลังขั้นที่สอง / วิวัฒนาการสายพลัง (`SECOND_AWAKENING`):** แสดงเมื่อตัวละครก้าวข้ามขีดจำกัดพลังขั้นสูง
- ทุกหน้าต่างนำเสนอมีปุ่ม **"ข้ามฉากนำเสนอ"** ซึ่งบันทึกสถานะการดูแล้วโดยไม่ลบหรือเพิ่มรางวัลซ้ำซ้อน

---

## 7. ACHIEVEMENT SYSTEM ARCHITECTURE (60 ACHIEVEMENTS)
- ออกแบบคลังความสำเร็จแบบ Data-Driven จำนวน **60 รายการ** ใน `PHASE_104_ACHIEVEMENTS_CATALOG`:
  - **หมวดหมู่ร่วมทั้งสองโลก (`COMMON`):** 24 รายการ (ครอบคลุมช่วงวัย 1 ปี, 12 ปี, 18 ปี, 60 ปี, 80 ปี, การฝึกฝนค่าสถานะ, การแต่งงาน, การมีทายาท, การสืบทอดตระกูลรุ่นที่ 2 และรุ่นที่ 3, การสะสมทรัพย์สิน, การสร้างทักษะเฉพาะตัว ฯลฯ)
  - **หมวดหมู่โลกต่างโลก (`ISEKAI`):** 18 รายการ (พิธีรับพรอายุ 12 ปี, เส้นทางผู้ไร้พร, การเป็นสมาชิกกิลด์นักผจญภัย, การเลื่อนแรงก์ S, การศึกษาเวทมนตร์, การวิวัฒนาการพรศักดิ์สิทธิ์ ฯลฯ)
  - **หมวดหมู่โลกฮันเตอร์ (`HUNTER`):** 18 รายการ (การอยู่ในเหตุการณ์เกตแห่งแรก, การตื่นพลังฮันเตอร์หลังอายุ 12 ปี, การลงทะเบียนฮันเตอร์, การเลื่อนแรงก์ S, เส้นทางพลเรือนผู้มั่งคั่ง, การตื่นพลังครั้งที่สอง ฯลฯ)
- **หลักฐานจริงและไร้รางวัลโกงเกม:** ทุกความสำเร็จต้องมี `sourceRecordIds` อ้างอิงจากสถานะจริงในเกม และ **ไม่แจกค่าสถานะ เงิน หรือพลังพิเศษฟรี** เพื่อรักษาสมดุลของเกม
- **การแยกขอบเขต (`Scope Isolation`):** รองรับขอบเขต `LIFE` (เฉพาะชีวิตปัจจุบัน), `DYNASTY` (ภายในตระกูลเดียวกัน) และ `PROFILE` (สะสมระดับโปรไฟล์ผู้เล่น)

---

## 8. STORY & LIFE SUMMARY POLISH
- พัฒนาระบบ **บันทึกตำนานชีวิต (`Life Chronicle — "เรื่องราวชีวิตของฉัน"`)** ใน `Phase104ReleaseCandidateEngine.buildLifeChronicle(state)` ที่รวบรวมประวัติชีวิตจริงมาจัดแบ่งเป็นบทตามช่วงอายุ (`วัยทารกและปฐมวัย`, `ก้าวสู่วัยรุ่นและพิธีอายุ 12 ปี`, `วัยผู้ใหญ่และการสร้างเส้นทางอาชีพ`, `วัยกลางคนและเสาหลักของตระกูล`, `ปัจฉิมวัยและมรดกแห่งแผ่นดิน`)
- หน้าจอเมื่อตัวละครเสียชีวิตแสดงหัวข้อ **`"บทสรุปของชีวิต · LIFE SUMMARY"`** พร้อมสาเหตุการเสียชีวิต อายุขัย อาชีพสูงสุด ชื่อเสียง ทรัพย์สินสุทธิ ความสำเร็จที่ปลดล็อก และปุ่มเปิดอ่าน **`"เรื่องราวชีวิตของฉัน (Life Chronicle)"`**

---

## 9. SOUND & ATMOSPHERE CONTROLLER
- สร้าง `SoundAndAtmosphereEngine` ด้วย **Web Audio API Procedural Synthesis** (ไม่พึ่งพาไฟล์เสียงหรือ CDN ภายนอก ทำงานแบบ Offline 100%)
- รองรับคิวเสียงสำคัญ (`BUTTON_SOUND`, `CHOICE_OPEN_SOUND`, `CHOICE_CONFIRM_SOUND`, `MAJOR_MILESTONE_SOUND`, `AWAKENING_OR_BLESSING_SOUND`, `DANGER_WARNING_SOUND`, `ACHIEVEMENT_UNLOCK_SOUND`, `DEATH_SUMMARY_SOUND`)
- รองรับการปรับ `Master Volume`, `Music Volume`, `SFX Volume`, ปุ่ม `Mute All`, การระงับเสียงอัตโนมัติเมื่อแท็บเบราว์เซอร์ถูกซ่อน (`visibilitychange`) และการจำกัดความถี่เสียงในโหมด `Auto Play x10`

---

## 10. ACCESSIBILITY & SETTINGS IMPROVEMENTS
- หน้าต่างตั้งค่า (`SettingsModal`) รองรับการปรับขนาดตัวอักษร (`ปกติ`, `ใหญ่`, `ใหญ่มาก`), โหมดลดแอนิเมชัน (`Reduced Motion`), ความเข้มข้นเอฟเฟกต์ภาพ, การยืนยันก่อนตัดสินใจตัวเลือกเสี่ยงสูง และตัวควบคุมเสียงครบชุด
- ปุ่ม **"รีเซ็ตการตั้งค่าเป็นค่าเริ่มต้น"** จะรีเซ็ตเฉพาะค่าการตั้งค่าโดยไม่ลบช่องเซฟและไม่ลบบันทึกตำนานชีวิต (`Legacy Archive`)

---

## 11. PLAYER FEEDBACK & DIAGNOSTIC REPORT IMPROVEMENTS
- ขยายหมวดหมู่การรายงานปัญหาเป็น **8 หมวดหมู่**:
  1. `GENERAL_BUG` — บั๊กทั่วไป
  2. `NPC_AND_NAMES` — NPC และชื่อ
  3. `EVENT_AND_CHOICES` — เหตุการณ์และตัวเลือก
  4. `POWER_AND_SKILLS` — พลังและทักษะ
  5. `SAVE_SYSTEM` — ระบบเซฟ
  6. `PERFORMANCE` — ประสิทธิภาพ / ความลื่นไหล
  7. `THAI_LOCALIZATION` — ภาษาไทย / ข้อความ
  8. `SUGGESTION` — ข้อเสนอแนะ
- แนบข้อมูลวินิจฉัยครบถ้วน (`gameVersion: "1.0.0-rc.1"`, `worldType`, `worldSeed`, `worldMonth`, `characterAge`, `activeSlot`, `generationNumber`, `recentEventIds`, `recentErrors`, `averageMonthlyTickMs`) พร้อมปุ่มคัดลอกข้อความและดาวน์โหลดไฟล์ JSON

---

## 12. AUTOMATED TEST RESULTS (40 / 40 PASS)
รันชุดทดสอบ `npx tsx src/tests/phase104ReleaseCandidateTests.ts` ผ่านครบ **40 / 40 รายการ**:
- `TEST 01`–`TEST 05`: Main Menu, Continue Game, World A New Game, World B New Game, Isekai Prologue Skip (`PASS`)
- `TEST 06`–`TEST 12`: Birth Intro, Zero Pre-Age-12 Leak Guard, World A Age 12 Ceremony, Unblessed Talent Discovery, World B First Gate Once-Per-World, Hunter Pre-12 Awakening Prevention, Idempotent Milestone Skip (`PASS`)
- `TEST 13`–`TEST 20`: Virtualized Life Log, Unique Choice Event Popup, Choice Outcome Deltas, Live Stats Snapshot During Auto Play, Attribute Breakdown Consistency, Power & Custom Skill ViewModel, Story Journal VM, Cultural Naming & Family Tree Consistency (`PASS`)
- `TEST 21`–`TEST 28`: 60 Achievements Catalog, Evidence-Backed Unlocks, Zero Free Rewards, Scope Isolation (`LIFE`/`DYNASTY`/`PROFILE`), Dynamic Life Chronicle, Death Summary Accuracy, Legacy Record Deduplication, Generational Transition (`PASS`)
- `TEST 29`–`TEST 35`: 3-Slot Save Isolation, Delete Save & Anti-Resurrection Guard, Export/Import JSON Validation, Audio Settings Persistence, Accessibility Settings Persistence, Safe Settings Reset, 8-Category Feedback Diagnostic Export (`PASS`)
- `TEST 36`–`TEST 40`: Mobile 320px/375px & Rarity Tokens Check, Scrollable Choice Popup Contract, Auto Play x10 Stability (`8.24 ms/tick`), 3-Generation Dynasty Run, Full Release Candidate Regression Suite (`PASS`)

---

## 13. PLAYTEST REPORT DISCLOSURE (AUTOMATED VS HUMAN)
- **Automated Engine & UI ViewModel Playtests:** ดำเนินการทดสอบอัตโนมัติครบ 40 กรณีทดสอบใน Phase 10.4 และ 40 กรณีทดสอบใน Phase 10.3 (รวมถึงการจำลองระยะยาว 10 ปี ถึง 1,000 ปี และการสืบทอดตระกูล 3 รุ่น)
- **Human Interactive Playtests:** การตรวจสอบในสภาพแวดล้อมพัฒนานี้เป็นการทดสอบผ่าน Automated Simulation Harness และการตรวจสอบสถานะคอมโพเนนต์/ViewModel เชิงโครงสร้าง (ไม่ได้อ้างเท็จว่าเป็นการใช้ผู้ทดสอบมนุษย์ภายนอก)

---

## 14. RELEASE DOCUMENTATION DELIVERABLES
สร้างเอกสารประกอบการปล่อยรุ่น Release Candidate ครบทั้ง 5 ไฟล์ที่รูทของโปรเจกต์:
1. `/README.md`
2. `/CHANGELOG.md`
3. `/PLAYER_GUIDE.md`
4. `/KNOWN_ISSUES.md`
5. `/PHASE_10_4_RELEASE_CANDIDATE_REPORT.md`

---

## 15. FINAL RELEASE CANDIDATE READINESS VERDICT
**VERDICT: READY FOR RELEASE CANDIDATE (`Version 1.0.0-rc.1`)**
- TypeScript Build & ESLint Verification: **PASS (0 Errors)**
- Phase 10.4 Release Candidate Automated Suite: **40 / 40 PASS**
- Phase 10.3 Performance & Mobile Regression Suite: **40 / 40 PASS**
- Core Invariants (Phase 1 – Phase 10.4): **100% VERIFIED**
