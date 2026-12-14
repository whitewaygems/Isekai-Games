# CHANGELOG — ประวัติการพัฒนา ONE LIFE, TWO WORLDS (ชีวิตเดียว สองโลก)

เอกสารนี้บันทึกการเปลี่ยนแปลงที่เกิดขึ้นจริงในโค้ดเบสตั้งแต่เริ่มต้นจนถึง **Version 1.0.0 (Phase 10.5 Official Release Readiness)**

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
