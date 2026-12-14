# รายการไลบรารีและสัญญาอนุญาตบุคคลที่สาม (THIRD-PARTY LICENSES) — Version 1.0.0

เอกสารนี้แสดงรายการแพ็กเกจ ซอฟต์แวร์ไลบรารี ฟอนต์ และทรัพยากรทั้งหมดที่ใช้ในโปรเจ็กต์ **ONE LIFE, TWO WORLDS (ชีวิตเดียว สองโลก)** รุ่น `1.0.0` พร้อมสถานะสัญญาอนุญาตจริง

---

## 1. ไลบรารีหลักที่ใช้ใน Production Bundle (Runtime Dependencies Used in `/src`)

| ชื่อแพ็กเกจ | เวอร์ชันใน `package.json` | สัญญาอนุญาต (License) | การใช้งานในเกม | สถานะการใช้งานเชิงพาณิชย์ |
| :--- | :--- | :--- | :--- | :--- |
| `react` | `^19.0.0` | MIT License | โครงสร้าง UI และ State Rendering | อนุญาต (Verified) |
| `react-dom` | `^19.0.0` | MIT License | DOM Rendering สำหรับเว็บแอปพลิเคชัน | อนุญาต (Verified) |
| `lucide-react` | `^0.546.0` | ISC License | ไอคอนประกอบ UI ภายในเกม | อนุญาต (Verified) |
| `motion` | `^12.23.24` | MIT License | แอนิเมชันการเปลี่ยนหน้าและหน้าต่างป๊อปอัป | อนุญาต (Verified) |

---

## 2. เครื่องมือสร้างและพัฒนา (Build & Development Tooling)

| ชื่อแพ็กเกจ | เวอร์ชัน | สัญญาอนุญาต (License) | การใช้งาน |
| :--- | :--- | :--- | :--- |
| `vite` | `^6.2.0` | MIT License | Bundler และ Production Build (`npm run build`) |
| `@vitejs/plugin-react` | `^5.0.4` | MIT License | คอมไพเลอร์ React สำหรับ Vite |
| `tailwindcss` | `^4.1.14` | MIT License | ระบบ CSS Utility Styling |
| `@tailwindcss/vite` | `^4.1.14` | MIT License | ปลั๊กอิน Tailwind CSS สำหรับ Vite |
| `typescript` | `~5.8.2` | Apache-2.0 License | ตรวจสอบชนิดข้อมูล (`npm run typecheck`) |
| `tsx` | `^4.21.0` | MIT License | รันชุดทดสอบ TypeScript (`npm test`) |

*(หมายเหตุ: แพ็กเกจ `@google/genai`, `express`, และ `dotenv` ที่ปรากฏใน `package.json` มาจากแม่แบบเริ่มต้นของสภาพแวดล้อมพัฒนา ไม่มีการ import หรือใช้งานใดๆ ในซอร์สโค้ด `/src` และไม่ถูกรวมอยู่ใน Client Production Bundle `dist/`)*

---

## 3. ฟอนต์ เสียง และกราฟิก (Fonts, Audio & Visual Assets)

| รายการ | แหล่งที่มา | สัญญาอนุญาต (License) | หมายเหตุ |
| :--- | :--- | :--- | :--- |
| **ฟอนต์ Sarabun** | Google Fonts (Cadson Demak) | SIL Open Font License 1.1 (OFL-1.1) | ฟอนต์ภาษาไทยหลักของเกม |
| **ฟอนต์ Cinzel** | Google Fonts (Natanael Gama) | SIL Open Font License 1.1 (OFL-1.1) | ฟอนต์หัวข้อสไตล์คลาสสิก |
| **ฟอนต์ IBM Plex Mono** | Google Fonts (IBM) | SIL Open Font License 1.1 (OFL-1.1) | ฟอนต์ตัวเลขและค่าสถานะ |
| **ระบบเสียงประกอบ (SFX)** | สร้างขึ้นเองภายในโค้ด (`SoundAndAtmosphereEngine`) | 1st-Party Original Code (Web Audio API Oscillator) | ไม่ใช้ไฟล์เสียงภายนอก ปลอดปัญหาลิขสิทธิ์ 100% |
| **กราฟิกและ SVG Badge** | สร้างขึ้นเองด้วย Tailwind CSS & Inline SVG + `lucide-react` | 1st-Party Original Code / ISC License | ไม่ใช้ภาพที่มีลิขสิทธิ์จากเกมอื่น |
