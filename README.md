# ONE LIFE, TWO WORLDS — ชีวิตเดียว สองโลก (Version 1.0.0)

เกมจำลองชีวิตและสวมบทบาทแบบข้อความภาษาไทย (Text-Based Life Simulation RPG) ที่จำลองชีวิตของตัวละครตั้งแต่แรกเกิดจนถึงวาระสุดท้าย เดือนต่อเดือน (1 Tick = 1 เดือน) ในสองโลกคู่ขนานที่มีกฎเกณฑ์ วัฒนธรรม และโครงสร้างสังคมแตกต่างกันอย่างสิ้นเชิง พร้อมระบบสืบทอดสายตระกูลหลายชั่วอายุคน (Multi-Generational Dynasty) ที่ทำงานแบบ 100% Deterministic บนฝั่ง Client โดยไม่ใช้ Runtime AI API

---

## 1. ข้อมูลจำเพาะรุ่นเผยแพร่ (Version 1.0.0 Metadata)

| รายการ | ค่าปัจจุบัน |
| :--- | :--- |
| **Game Title** | ONE LIFE, TWO WORLDS (ชีวิตเดียว สองโลก) |
| **Game Version** | `1.0.0` (Official Release Ready) |
| **Build Version** | `1.0.0-build.105` |
| **Game Engine / Narrative Engine** | `3.0.0` / `3.0.0` |
| **โครงสร้างข้อมูลภายในเอนจิน** | `12.10.0` ใน `gameState.engine2.schemaVersion` |
| **โครงสร้างช่องเซฟ** | `10.5.0` ใน `SaveMetadata.saveVersion` |
| **Content Version** | `1.0.0-offline-thai` |
| **Balance Version** | `10.2.1` |
| **Asset Cache Version** | `1.0.0-pwa-cache-v1` |
| **Technical Release Status** | `RELEASE_READY` |
| **Human Playtest Status** | `PENDING` (ผ่านการทดสอบจำลองอัตโนมัติครบทุกฉากทัศน์แล้ว รอผู้เล่นมนุษย์ประเมินความพึงพอใจ) |
| **Publication Status** | `NOT_PUBLISHED` |

---

## 2. ภาพรวมของเกมและสองโลกหลัก

1. **โลก A — ต่างโลกแฟนตาซี (Isekai Fantasy World / Aetheria)**:
   - เริ่มต้นจากบทนำชีวิตก่อนหน้า (32 ฉากทัศน์) ก่อนเกิดใหม่ในฐานะทารกวัย 0 ปี เดือนที่ 1
   - เมื่ออายุครบ **12 ปีบริบูรณ์ (144 เดือน)** ตัวละครทุกคนจะเข้าสู่ **พิธีรับพรศักดิ์สิทธิ์และการค้นพบพรสวรรค์ (Age 12 Blessing & Talent Discovery Ceremony)**
   - เส้นทางอาชีพครอบคลุมทั้งสายเวทมนตร์ อัศวิน นักผจญภัย นักบวช พ่อค้า ช่างฝีมือ นักเล่นแร่แปรธาตุ ขุนนาง และผู้บริหารอาณาจักร พร้อมเนื้อเรื่องหลัก **สงครามแห่งมงกุฎผลึก**
2. **โลก B — โลกยุคปัจจุบันและฮันเตอร์ (Modern Hunter World)**:
   - เริ่มต้นในโลกยุคปัจจุบันก่อนการเปิดออกของเกตแห่งแรก (Pre-First-Gate Era)
   - เหตุการณ์ระดับโลก **First Gate (รอยแยกมิติแห่งแรก)** จะอุบัติขึ้นเพียงครั้งเดียวต่อโลกตาม World Timeline (เดือนโลกที่ 144 ในฉากทัศน์มาตรฐาน)
   - เมื่อตัวละครมีอายุครบ **12 ปีขึ้นไป (`ageMonths >= 144`)** และเกตแรกเปิดออกแล้ว จึงจะเข้าสู่การประเมินการตื่นพลังฮันเตอร์ (ไม่รับประกันว่าทุกคนจะตื่นพลัง)
   - ผู้ที่ไม่ตื่นพลัง (`UNAWAKENED`) สามารถใช้ชีวิตและก้าวหน้าในสายอาชีพพลเรือนได้อย่างสมบูรณ์ เช่น แพทย์ นักวิจัย นักวิเคราะห์เกต วิศวกร นักธุรกิจ ครู หรือเจ้าหน้าที่รัฐ หรืออาจพบเหตุการณ์ตื่นพลังล่าช้า (`LATE_AWAKENED`) ในภายหลัง

---

## 3. ข้อกำหนดระบบและการติดตั้ง (Environment & Setup)

- แนะนำ **Node.js 24** สำหรับการพัฒนาและทดสอบเกม
- **npm**: รุ่น 9.x ขึ้นไป
- **เว็บเบราว์เซอร์ที่รองรับ**: Chrome, Edge, Safari, Firefox (รองรับหน้าจอแนวตั้ง Mobile Portrait ตั้งแต่ 320px–480px ตลอดจน Tablet และ Desktop)

### คำสั่งสำหรับนักพัฒนา (Developer Commands)

```bash
# 1. ติดตั้ง Dependencies
npm install

# 2. เปิดเซิร์ฟเวอร์พัฒนา (Development Server บนพอร์ต 3000)
npm run dev

# 3. ตรวจสอบ TypeScript Type Checking
npm run typecheck

# ตรวจการย้ายเซฟ การเล่นต่อ และเส้นเรื่อง Phase 12
npm run test:stability

# 4. รันชุดทดสอบความพร้อมรุ่น 1.0 (Phase 10.5 Release Readiness & 2,000-Life Regression Suite)
npm test

# 5. รันชุดทดสอบ Release Candidate 40 ข้อ (Phase 10.4)
npx tsx src/tests/phase104ReleaseCandidateTests.ts

# 6. รันชุดทดสอบประสิทธิภาพและมือถือ 40 ข้อ พร้อม Benchmark 1,000 ปี (Phase 10.3)
npx tsx src/tests/phase103PerformanceAndMobileTests.ts

# 7. สร้าง Production Build ลงในโฟลเดอร์ dist/
npm run build

# 8. ทดสอบเปิด Production Build
npm run preview
```

---

## 4. การจัดการข้อมูลบันทึกและการสำรองข้อมูล (Save Management & Backup)

- เกมมีช่องบันทึกแยกอิสระ **3 ช่อง (Save Slots 01–03)** จัดเก็บใน `localStorage` ของเบราว์เซอร์ พร้อมระบบป้องกันการเขียนทับข้ามเซสชัน (`SaveCommitToken`, `slotGeneration`, `saveRevision`, และ Tombstone Registry)
- รองรับการส่งออก (**Export JSON**) และนำเข้า (**Import JSON**) รายช่องบันทึก รวมถึงชุดสำรองข้อมูลทั้งหมดของผู้เล่น (**Full Player Backup Bundle** ครอบคลุมทั้ง 3 ช่องบันทึก การตั้งค่า และหอจดหมายเหตุตระกูล)
- **คำเตือนสำคัญ**: ข้อมูลใน `localStorage` ผูกอยู่กับเบราว์เซอร์และโดเมน (Origin) หากล้างข้อมูลเว็บไซต์ (Clear Site Data) ใช้โหมดไม่ระบุตัวตน หรือย้ายโดเมน ข้อมูลในเครื่องอาจสูญหาย แนะนำให้ส่งออกไฟล์สำรอง (Export Save JSON) เก็บไว้เป็นระยะ

---

## 5. ค้นหาเอกสารตามงาน

### เล่นเกมและดูแลเซฟ

- [`PLAYER_GUIDE.md`](./PLAYER_GUIDE.md) — คู่มือการเล่นฉบับสมบูรณ์สำหรับผู้เล่น
- [`BACKUP_AND_RECOVERY.md`](./BACKUP_AND_RECOVERY.md) — คู่มือการสำรองและกู้คืนข้อมูลสำหรับผู้เล่น
- [`KNOWN_ISSUES.md`](./KNOWN_ISSUES.md) — ข้อจำกัดที่ทราบและรายการดูแลรักษาหลังเปิดตัว
- [`PRIVACY_INFORMATION.md`](./PRIVACY_INFORMATION.md) — ข้อมูลความเป็นส่วนตัวและการทำงานของเครือข่าย

### พัฒนาและทดสอบ

- [ตรวจการเล่นต่อและเส้นเรื่อง](./docs/testing/playback.md) — จุดที่ควรตรวจเมื่อเปลี่ยนระบบเวลา หน้าต่างเหตุการณ์ หรือการโหลดเซฟ
- [`SAVE_FORMAT.md`](./SAVE_FORMAT.md) — โครงสร้างข้อมูลไฟล์บันทึกและกฎการอัปเกรดข้ามเวอร์ชัน
- [`DEPLOYMENT_GUIDE.md`](./DEPLOYMENT_GUIDE.md) — คู่มือการเตรียมติดตั้งสำหรับระบบ Static Web / PWA
- [`THIRD_PARTY_LICENSES.md`](./THIRD_PARTY_LICENSES.md) — รายการไลบรารี ฟอนต์ และสัญญาอนุญาตทั้งหมด

### ประวัติรุ่นและผลตรวจเดิม

รายงานกลุ่มนี้บันทึกผล ณ รุ่นที่ระบุ หากแก้เอนจินให้รันชุดทดสอบของรุ่นปัจจุบันอีกครั้ง

- [`CHANGELOG.md`](./CHANGELOG.md) — ประวัติการพัฒนาตั้งแต่รุ่นเริ่มต้นจนถึง Version 1.0.0
- [`TEST_REPORT.md`](./TEST_REPORT.md) — รายงานผลการทดสอบอัตโนมัติและผลจำลอง 2,000 ชีวิต
- [`RELEASE_CHECKLIST.md`](./RELEASE_CHECKLIST.md) — ตารางตรวจสอบ 14 Release Gates
- [`RELEASE_REPORT.md`](./RELEASE_REPORT.md) — บันทึกการปล่อยรุ่น Version 1.0.0 (Release Notes ภาษาไทย)
- [`PHASE_10_5_FINAL_RELEASE_REPORT.md`](./PHASE_10_5_FINAL_RELEASE_REPORT.md) — รายงานสรุปผลการตรวจสอบทางวิศวกรรมครบ 52 หัวข้อ
