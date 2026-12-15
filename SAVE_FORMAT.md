# โครงสร้างข้อมูลไฟล์บันทึกและมาตรฐานการอัปเกรด (SAVE FORMAT & SCHEMA SPECIFICATION) — Version 1.0.0

เอกสารนี้อธิบายโครงสร้างข้อมูลบันทึก (`StoredSlotEnvelope` และ `OLTW_FULL_BACKUP_V1`) คีย์การจัดเก็บใน `localStorage` และกลไกการแปลงข้อมูลข้ามเวอร์ชัน (Safe Version Migration) ใน `Phase88SaveAndSettingsEngine`

---

## 1. การแยกเลขเวอร์ชัน (Version Separation Architecture)

| ตัวแปร | ค่าใน Version 1.0.0 | หน้าที่ |
| :--- | :--- | :--- |
| `PHASE_88_GAME_VERSION` | `1.0.0` | เลขรุ่นของตัวเกมที่แสดงต่อผู้เล่น |
| `PHASE_88_BUILD_VERSION` | `1.0.0-build.105` | เลขรุ่นของ Build สำหรับการตรวจสอบการอัปเดต |
| `PHASE_88_SAVE_SCHEMA_VERSION` | `10.5.0` | โครงสร้างของช่องเซฟ (`SaveMetadata.saveVersion`) |
| `ENGINE_SCHEMA_VERSION` | `12.10.0` | ข้อมูลจำลองใน `gameState.engine2.schemaVersion` |
| `ENGINE_VERSION` และ `NARRATIVE_VERSION` | `3.0.0` | เอนจินเกมและเอนจินเล่าเรื่อง |
| `PHASE_88_CONTENT_VERSION` | `1.0.0-offline-thai` | เลขรุ่นของฐานข้อมูลเหตุการณ์ ทักษะ และเนื้อหาภาษาไทย |
| `BALANCE_CONFIG_VERSION` | `10.2.1` | เลขรุ่นของตารางสมดุลเกม |
| `PHASE_88_ASSET_CACHE_VERSION` | `1.0.0-pwa-cache-v1` | เลขรุ่นของ Service Worker / PWA Cache |

---

Engine 3 ยังคงใช้คีย์ `engine2` เพื่อเปิดเซฟรุ่นเดิมได้ การเปลี่ยนเลขรุ่นเอนจินจึงไม่ต้องเปลี่ยนชื่อคีย์ของช่องเซฟ เมื่อโหลดช่องเซฟ เกมจะเริ่มเซสชันใหม่และปิดเมนูที่เปิดค้างไว้ โดยเก็บคำถาม ผลการเลือก และหน้าต่างสำคัญที่ยังไม่ได้อ่าน ดู [กรณีทดสอบ](./docs/testing/playback.md)

## 2. คีย์การจัดเก็บข้อมูลใน `localStorage` (Storage Keys)

- **ช่องบันทึกหลัก (Primary Slot Storage)**:
  - ช่อง 01: `oltw_save_slot_1_v88`
  - ช่อง 02: `oltw_save_slot_2_v88`
  - ช่อง 03: `oltw_save_slot_3_v88`
- **ข้อมูลสำรองรายช่อง (Per-Slot Atomic Backup)**:
  - `oltw_save_slot_1_backup_v88` .. `oltw_save_slot_3_backup_v88`
- **ข้อมูลสำรองก่อนการอัปเกรดเวอร์ชัน (Pre-Migration Snapshot)**:
  - `oltw_save_slot_1_premig_v105` .. `oltw_save_slot_3_premig_v105`
- **ทะเบียนควบคุมรุ่นและ Tombstone (Authoritative Slot Registry)**:
  - `oltw_slot_registry_v931` (เก็บ `slotGeneration`, `saveRevision`, `activeLifeId`, `activeWorldId`, `activeSessionId`, `deletedAt`, `deletedGeneration`)
- **การตั้งค่าส่วนกลางและหอจดหมายเหตุ**:
  - การตั้งค่า: `oltw_global_settings_v88`
  - หอจดหมายเหตุตระกูล: `oltw_legacy_archive_v88`
  - ความสำเร็จระดับโปรไฟล์: `oltw_profile_achievements_v104`

---

## 3. โครงสร้างไฟล์ส่งออกรายช่อง (`StoredSlotEnvelope`)

```json
{
  "slotId": 1,
  "status": "ACTIVE",
  "metadata": {
    "slotId": 1,
    "saveVersion": "10.5.0",
    "gameVersion": "1.0.0",
    "lifeId": "life_...",
    "worldId": "world_isekai_...",
    "sessionId": "sess_...",
    "slotGeneration": 1,
    "saveRevision": 12,
    "createdAt": 1796746000000,
    "updatedAt": 1796746400000,
    "characterName": "อคิราห์ ดาราฉาย",
    "gender": "male",
    "worldType": "isekai",
    "ageYears": 15,
    "ageMonths": 1,
    "race": "มนุษย์",
    "career": "นักเวทฝึกหัด",
    "rank": "E",
    "powerStatus": "ได้รับพร/ตื่นพลังแล้ว",
    "lifeStatus": "ALIVE",
    "worldSeed": 100001,
    "generationNumber": 1,
    "worldMonth": 180,
    "worldYear": 16
  },
  "gameState": {
    "version": "10.5.0",
    "seed": 100001,
    "rngState": 123456789,
    "tick": 180,
    "worldMonth": 180,
    "character": { "...": "ข้อมูลตัวละคร พรสวรรค์ พลัง ทักษะ และครอบครัว" },
    "world": { "...": "ข้อมูลโลก ภูมิภาค ฝ่าย และเกตแรก" },
    "npcs": [ "...ข้อมูล NPC ที่ยังมีชีวิต..." ],
    "phase103": { "...คลังประวัติศาสตร์ NPC ที่ล่วงลับและสรุปบันทึก..." }
  }
}
```

---

## 4. กฎการอัปเกรดข้ามเวอร์ชันและความปลอดภัย (Migration & Forward-Version Rules)

1. **Backward Compatibility (`v8.0` – `v10.4` -> `v10.5`)**:
   - เมื่อโหลดเซฟจากรุ่นก่อนหน้า ระบบจะบันทึกสำเนาต้นฉบับลงใน `SLOT_PRE_MIGRATION_BACKUP_KEYS` ก่อนเสมอ
   - จากนั้นเรียก `GameEngine.migrateSaveData()` เพื่อเติมฟิลด์ใหม่โดยไม่สุ่มชื่อ NPC ใหม่ ไม่สุ่มพรวัย 12 ปีใหม่ และไม่รีเซ็ต `rngState` หรือ `worldMonth`
2. **Forward-Version Rejection (`isIncompatibleFutureVersion`)**:
   - หากไฟล์เซฟมี `saveVersion` ที่มีเลขหลัก (`major`) สูงกว่า `10` (เช่น `11.0.0`) หรือ `gameVersion` ที่มีเลขหลักสูงกว่า `1` (เช่น `2.0.0`) ระบบจะปฏิเสธการโหลด/นำเข้าพร้อมข้อความแจ้งเตือน `INCOMPATIBLE_VERSION` และไม่เขียนทับข้อมูลเดิมในช่องบันทึก
3. **Security Validation (`containsForbiddenImportKeysOrScripts`)**:
   - ปฏิเสธไฟล์ที่มีขนาดเกิน `2 MB`
   - ปฏิเสธไฟล์ที่มีคีย์ `__proto__`, `prototype`, `constructor` หรือมีโค้ด `<script>`, `javascript:`, `onerror=`, `onload=`
