# CHANGELOG — ประวัติการพัฒนา ONE LIFE, TWO WORLDS (ชีวิตเดียว สองโลก)

เอกสารนี้บันทึกการเปลี่ยนแปลงที่เกิดขึ้นจริงในโค้ดเบสตั้งแต่เริ่มต้นจนถึง **Version 1.0.0 (Phase 10.5 Official Release Readiness)**

---

## Phase 12.12 — บทสนทนาและความต่อเนื่องของเรื่องราว

- เลือกบทพูดตามเรื่องที่กำลังคุย ช่วงวัย ความสัมพันธ์ และยุคของแต่ละโลก เช่น วันเปิดเกต พิธีรับพร และรายจ่ายฉุกเฉินในบ้าน
- จำบทเปิดล่าสุดได้สูงสุด 8 ประโยคในเซฟเดิมและเซฟใหม่ การดูตัวอย่างหรือคัดฉากที่ไม่ผ่านจะไม่เปลี่ยนประวัติบทพูด
- ตัดข้อความอธิบายระบบซ้ำในฉาก ใช้ชื่อจริงในเหตุการณ์และบันทึกการเลือก และนำรหัสตัวเลือกออกจากคำใบ้
- เพิ่มชุดทดสอบ `npm run test:phase1212` ใน `test:stability`

## Phase 12.11 — เชื่อมคลังเรื่องราวกับการเล่นจริง

- เมื่อเริ่มชีวิตหรือโหลดเซฟ ระบบลงทะเบียนคลังเพิ่ม 600 ฉากและ 60 เส้นเรื่อง ใช้หมายเลข schema เดิม 12.10.0 และแยกบันทึกการตัดสินใจเดิมออกจากข้อมูลจำลองรายเดือน
- การคัดเลือกฉากใช้เงื่อนไขอายุ โลก ตัวละคร และทรัพยากรเดิมร่วมกับคะแนนความต่อเนื่องและประวัติการนำเสนอ ฉากใหม่ต้องมีตัวเลือกที่ทำได้อย่างน้อยสองทาง
- เรื่องส่วนตัวของ NPC และปริศนาอัปเดตเดือนละครั้ง ปริศนาใช้ช่องตัดสินใจเดียวกับเหตุการณ์เสริม ผู้เล่นเลือกเลื่อนการสืบหาหรือรวบรวมเบาะแสอย่างน้อยสองชิ้นก่อนสรุปคำตอบ
- เชื่อมบทสนทนาตามสถานการณ์และบันทึกกิจกรรมรายเดือน รองรับตัวแปรชื่อแบบเดิมและแบบใหม่ แก้ข้อความที่เปิดเผยเรื่องเกตก่อนเวลา
- รัน `npm run test:phase1211` เพื่อตรวจคลัง การย้ายเซฟ การเลือกและปฏิเสธ การสืบปริศนา และความเป็นส่วนตัวเมื่อเปลี่ยนรุ่น รวมชุดนี้ใน `npm run test:stability` แล้ว
- ฉากที่ใช้ได้เฉพาะก่อนอายุ 12 ปียังคงอยู่ภายใต้ข้อจำกัดของตัวเลือกเหตุการณ์วัยเด็ก การปรับเส้นทางดังกล่าวอยู่ในแผน Phase 12.13

## [1.0.0-ux.2.2] — UX Phase 2.2: Event Pacing Benchmark & Hunter Catalog Weight Tuning

### Added
- **Event Pacing Benchmark (`src/tests/phase22EventPacingTest.ts`, `npm run test:pacing`)**: สคริปต์วัดจังหวะเหตุการณ์ถาวรจำลอง 200 ชีวิต Isekai + 200 ชีวิต Hunter (รวม 400 ชีวิต) แยก 6 ช่วงวัย (`0-5`, `6-11`, `12-17`, `18-29`, `30-49`, `50+`) โดยใช้ `GameEngine.advanceOneMonth()` ตัวจริงของเกม พร้อมตรวจเป้าหมาย 3–6 Choice Events/ปี สำหรับช่วงวัย 12+

### Changed
- **Data-Only Hunter Adult Catalog Weights & Cooldowns (`phase7/normalizer.ts`, `phase85/normalizer85.ts`, `phase94/builders.ts`, `phase95/builders.ts`, `phase96/builders.ts`)**: ปรับเฉพาะค่า `weight` (+8) และลด `cooldownMonths` (`36 → 24` เดือน) ของเหตุการณ์เดี่ยววัย 12+ โลก Hunter เพื่อให้สัดส่วนน้ำหนักเหตุการณ์เฉพาะโลก Hunter ของพลเรือนไม่ตื่นพลังเพิ่มขึ้นจาก `47.0%` เป็น `52.2%` โดยไม่แก้ logic ของเอนจิน ลำดับ RNG หรือ `event.id`/`choice.id` เดิม

---

## [1.0.0-ux.2.1] — UX Phase 2.1: Skip-to-Next-Event & Collapsible Quiet Months

### Added
- **Skip-to-Next-Event Mode (`App.tsx`, `BottomControlDock.tsx`)**: เพิ่มปุ่ม **⏭ เหตุการณ์ / ⏹ หยุด** ข้างปุ่ม `+1 เดือน` และ `▶ ออโต้` โดยวนเรียกฟังก์ชัน `advanceOneMonth()` ตัวเดิมในชั้น UI ต่อเนื่องจนกว่าจะพบเหตุการณ์ตัดสินใจ (Choice Event), จุดเปลี่ยนสำคัญ (Milestone), การเสียชีวิตของตัวละคร, หรือครบเพดานสูงสุด 12 เดือน เพื่อให้ผลสุ่มและสถานะเซฟตรงกับการกด `+1 เดือน` ด้วยมือ 100% พร้อมหยุดทันทีเมื่อเปิดหน้าต่างป๊อปอัป เปลี่ยนแท็บ เปิดเมนู หรือซ่อนแท็บเบราว์เซอร์ตามเงื่อนไข Hotfix 11.3.1
- **UI-Layer Collapsible Quiet-Month Folding (`src/utils/quietMonthFold.ts`, `EventAndLogCenter.tsx`)**: รวบบันทึกเดือนว่างที่ถูกข้าม (`category === 'focus'` และไม่ใช่เหตุการณ์สำคัญ) ตั้งแต่ 2 เดือนขึ้นไปให้แสดงเป็นแถวสรุป 1 บรรทัดที่แตะกางดูบันทึกแต่ละเดือนจริงได้ โดยอ้างอิงข้อความจากบันทึกจริงล้วนและไม่แก้ข้อมูล `state.lifeLog` หรือ RNG ของเอนจิน

---

## [1.0.0-ux.1] — UX Phase 1: UI Simplification & Progressive Disclosure

### Changed
- **5-Group Primary Bottom Navigation (`BottomControlDock.tsx`, `SecondaryGroupSubTabs.tsx`)**: ยุบรวมแถบนำทางด้านล่างจาก 17 แท็บ/เมนูเพิ่มเติม เหลือ 5 กลุ่มหลัก (**ชีวิต**, **ตัวฉัน**, **ผู้คน**, **เส้นทาง**, **โลก**) พร้อมคง `ActiveTabId` เดิมทั้ง 17 ค่าเพื่อไม่ให้ลิงก์ข้ามแท็บและระบบเดิมเสียหาย และย้าย **บันทึก (ช่องเซฟ 01–03)** กับ **ตั้งค่า** ไปไว้ในเมนูมุมขวาบน (`☰ เมนู`)
- **Progressive Disclosure (`ProgressiveDisclosure.ts`)**: ซ่อนแท็บย่อยที่ยังไม่เกี่ยวข้องในช่วงวัยเริ่มต้น และค่อยๆ ปลดล็อกตามอายุ/เหตุการณ์สำคัญ พร้อมข้อความแจ้งเตือนสั้นๆ เมื่อปลดล็อกใหม่ระหว่างเล่น (ไม่ซ่อนข้อมูลที่มีอยู่แล้วในเซฟเดิม และมีระบบย้อนกลับพร้อมแจ้งเตือนสั้นหากลิงก์ข้ามแท็บชี้ไปยังแท็บที่ยังล็อก)
- **Simplified "ชีวิต" Screen & Header (`TopStatusHeader.tsx`, `EventAndLogCenter.tsx`)**: แสดงเฉพาะการ์ดเป้าหมายปัจจุบัน บันทึกชีวิต และปุ่มควบคุมเวลา/จุดเน้นบนหน้าหลัก ส่วนรายละเอียดค่าพลัง 6 ด้านและที่มาของสถานะถูกจัดเก็บไว้ใต้ปุ่ม **ดูรายละเอียด**
- **4-Group Monthly Focus with Explicit 1-Tap Sub-Options (`src/data/common/index.ts`, `BottomControlDock.tsx`)**: จัดกลุ่มจุดเน้นรายเดือนเป็น 4 กลุ่มหลัก (**ฝึกฝน**, **ทำงาน / ผจญภัย**, **เข้าสังคม**, **พักผ่อน**) โดยให้ผู้เล่นเลือกจุดเน้นย่อยแตะเดียวด้วยตนเอง (จำค่าย่อยล่าสุดไว้ และคง `MonthlyFocusType` ทั้ง 7 ค่าครบถ้วน)
- **Compact Risk Icon Disclosure (`ChoiceEventModal.tsx`)**: แสดงป้ายไอคอนและสีระดับความเสี่ยงแบบย่อบนแต่ละทางเลือก และแตะที่ป้ายความเสี่ยงเพื่อขยายดูรายละเอียดระดับ 1–6 เปอร์เซ็นต์โอกาส และคำแนะนำโดยไม่กดส่งคำตอบ
- **Concise 3-Step Onboarding (`Phase9ReleaseComponents.tsx`)**: ปรับคำแนะนำผู้เล่นใหม่เป็น 3 ขั้นตอนกระชับที่กดข้ามได้และไม่แสดงซ้ำเมื่อผ่านแล้ว พร้อมอัปเดต `PLAYER_GUIDE.md` และคู่มือวิธีเล่นในเกมให้สอดคล้องกับการนำทางแบบใหม่

---

## [1.0.0] — Phase 10.5: Official Release Readiness & Final Certification

### Added
- **Forward-Version Save Protection (`isIncompatibleFutureVersion`)**: ป้องกันการโหลดหรือนำเข้าไฟล์เซฟที่สร้างจากโครงสร้างในอนาคตที่ตัวเกมปัจจุบันยังไม่รองรับ (เช่น Schema Major `> 10` หรือ Game Major `> 1`) โดยไม่เขียนทับไฟล์เซฟเดิม
- **Import Security & Sanitization Guards (`containsForbiddenImportKeysOrScripts`, `sanitizeUserProvidedText`)**: ป้องกัน Prototype Pollution (`__proto__`, `prototype`, `constructor`) และบล็อกแท็ก `<script>` หรือโปรโตคอล `javascript:` ในไฟล์เซฟที่นำเข้าและข้อความที่ผู้เล่นกำหนดเอง
- **Pre-Migration Backup Snapshot (`savePreMigrationBackup`, `restorePreMigrationBackup`)**: สำรองข้อมูลดิบก่อนการแปลงโครงสร้างเซฟข้ามเวอร์ชันโดยอัตโนมัติ เพื่อให้สามารถย้อนกลับ (Rollback) ได้หากจำเป็น
- **Full Player Backup Bundle (`exportFullPlayerBackupBundle`, `importFullPlayerBackupBundle`)**: รองรับการรวมข้อมูลทั้ง 3 ช่องบันทึก การตั้งค่า และหอจดหมายเหตุตระกูลเป็นชุดข้อมูลเดียวสำหรับการสำรองและกู้คืนครบวงจร
- **Phase 10.5 Official Release Automated Test & 2,000-Life Regression Suite (`src/tests/phase105OfficialReleaseTests.ts`)**: ทดสอบครบทั้ง 14 Release Gates, 12 Historical Bugs, 20 Playtest Scenarios, การจำลอง 2,000 ชีวิต (1,000 Isekai + 1,000 Hunter), 200 สายตระกูลหลายรุ่น และการจำลองความต่อเนื่องของโลก 100 / 300 / 500 / 1,000 ปี
- **ชุดเอกสารมาตรฐาน Version 1.0.0**: เพิ่ม `SAVE_FORMAT.md`, `BACKUP_AND_RECOVERY.md`, `TEST_REPORT.md`, `RELEASE_CHECKLIST.md`, `RELEASE_REPORT.md`, `PRIVACY_INFORMATION.md`, `THIRD_PARTY_LICENSES.md`, `DEPLOYMENT_GUIDE.md`, และ `PHASE_10_5_FINAL_RELEASE_REPORT.md`

### Changed
- ปรับสถานะเวอร์ชันอย่างเป็นทางการเป็น `1.0.0` (Save Schema `10.5.0`, Build `1.0.0-build.105`) พร้อมแยกสถานะ `TECHNICAL_RELEASE_STATUS = 'RELEASE_READY'`, `HUMAN_PLAYTEST_STATUS = 'PENDING'`, และ `PUBLICATION_STATUS = 'NOT_PUBLISHED'` อย่างชัดเจน

---

## [1.0.0-rc.1] — Phase 10.4: Final Polish, Achievements, Chronicle & Release Candidate

### Added
- ระบบความสำเร็จขับเคลื่อนด้วยข้อมูลจริง 60 รายการ (24 Common, 18 Isekai, 18 Hunter) แยกตามขอบเขต `LIFE`, `DYNASTY`, และ `PROFILE` โดยไม่แจกค่าสถานะหรือเงินฟรี
- ระบบบันทึกพงศาวดารชีวิต (`LifeChronicleDocument`) สรุปเรื่องราวตามช่วงวัยและเหตุการณ์สำคัญที่เกิดขึ้นจริง
- ระบบฉากนำเสนอจุดเปลี่ยนสำคัญของชีวิต (`MilestonePresentationOverlay`) สำหรับการถือกำเนิด พิธีรับพรวัย 12 ปี การเปิดเกตแรก การตื่นพลัง การเปลี่ยนรุ่น และบทสรุปหลังเสียชีวิต
- ระบบเสียงสังเคราะห์ผ่าน Web Audio API (`SoundAndAtmosphereEngine`) ที่ทำงานแบบ Offline 100% โดยไม่พึ่งไฟล์เสียงภายนอก
- ระบบสร้างรายงานข้อเสนอแนะและแจ้งปัญหา (`FeedbackBugReportPayload`) สำหรับส่งออกเป็นไฟล์ข้อความหรือ JSON ภายในเครื่อง

---

## [0.10.3] — Phase 10.3: Performance Optimization, Mobile Portrait Polish & Long-Horizon Scaling

### Added
- ระบบบีบอัดข้อมูลเซฟแบบไม่สูญเสียข้อมูล (`P103LZ1` Lossless Key Dictionary Compression) พร้อมการตรวจสอบ FNV-1a Checksum
- ระบบแบ่งระดับ NPC 3 ชั้น (`Tier 1` ครอบครัวและคนสำคัญ, `Tier 2` บุคคลสำคัญในโลก, `Tier 3` ประชากรพื้นหลัง) และคลังประวัติศาสตร์สำหรับ NPC ที่ล่วงลับ (`HistoricalColdArchiveState`)
- ระบบแสดงผลบันทึกชีวิตแบบ Virtualized Window (`computeVirtualizedLogWindow`) รองรับรายการบันทึกขนาดใหญ่โดยแสดงผลเฉพาะแถวที่อยู่ในหน้าจอ
- รองรับความเร็ว Auto Play ครบ 6 ระดับ (`x1, x2, x4, x6, x8, x10`) และตรวจสอบความเข้ากันได้ของหน้าจอแนวตั้งตั้งแต่ 320px ถึง 1024px

---

## [0.10.1 – 0.10.2] — Phases 10.1.1 & 10.2: Cultural Naming Realism, Age 12 Milestone & Gameplay Hotfixes

### Fixed & Added
- ระบบตั้งชื่อตามวัฒนธรรมและภูมิหลังครอบครัว (`CulturalNamingEngine` 18 โปรไฟล์วัฒนธรรม) ป้องกันการผสมชื่อและนามสกุลข้ามสัญชาติโดยไม่มีที่มา และบังคับใช้กฎการสืบทอดนามสกุลในครอบครัวเดียวกัน
- กำหนดให้พิธีรับพรศักดิ์สิทธิ์และการค้นพบพรสวรรค์ในโลก Isekai รวมถึงเกณฑ์อายุขั้นต่ำในการประเมินการตื่นพลังในโลก Hunter เกิดขึ้นเมื่ออายุครบ **12 ปีบริบูรณ์ (`ageMonths === 144`)** เท่านั้น และไม่เปิดเผยพรสวรรค์พิเศษก่อนวัย 12 ปี
- แยกโครงสร้างค่าสถานะ (`CharacterAttributeBreakdown`: Base, Developed, Temporary, Equipment, Power, Effective) เพื่อป้องกันการนับโบนัสซ้ำ

---

## [0.1.0 – 0.10.0] — Phases 1 to 10.0: Core Simulation, Living Worlds, Economy, Organizations, Dynasty & Procedural Narrative

### Added
- ระบบเดินเวลารายเดือน (`1 Tick = 1 เดือน`, แสดงเดือนที่ 1–12), Seeded RNG แบบ Deterministic, และระบบ Focus รายเดือน
- ระบบโลกคู่ขนาน Isekai & Hunter, เศรษฐกิจมีชีวิต, ธุรกิจ, การลงทุน, องค์กรและการเมืองระดับอาณาจักร/สมาคมฮันเตอร์
- ระบบสืบทอดสายตระกูลหลายชั่วอายุคน (`Phase97GenerationalEngine`, `Phase97BDynastyEngine`, `Phase97CInheritanceEngine`), วิวัฒนาการพลัง (`Phase98APowerEvolutionEngine`), การสร้างและหลอมรวมสกิลเฉพาะตัว (`Phase98BCustomSkillEngine`), และระบบเรื่องราวตามบริบท (`Phase99ProceduralNarrativeEngine`)
- ระบบจัดการช่องบันทึก 3 ช่องแบบ Authoritative (`Phase88SaveAndSettingsEngine`) ป้องกันปัญหาลบเซฟแล้วข้อมูลเดิมกลับมา
