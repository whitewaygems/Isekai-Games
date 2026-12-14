# คู่มือการเตรียมติดตั้งและเผยแพร่ (DEPLOYMENT GUIDE) — Version 1.0.0

เอกสารนี้อธิบายสถาปัตยกรรมจริงของแอปพลิเคชัน ขั้นตอนการสร้าง Production Build และข้อควรระวังในการติดตั้งสำหรับ **ONE LIFE, TWO WORLDS (ชีวิตเดียว สองโลก)** รุ่น `1.0.0`

> **หมายเหตุสถานะปัจจุบัน**: สถานะการเผยแพร่ปัจจุบันคือ `PUBLICATION_STATUS = NOT_PUBLISHED` เอกสารนี้จัดทำขึ้นเพื่อเตรียมความพร้อมทางเทคนิคเท่านั้น ยังไม่มีการ Deploy หรือเผยแพร่สู่สาธารณะโดยไม่ได้รับอนุญาตจากเจ้าของโปรเจ็กต์

---

## 1. สถาปัตยกรรมแอปพลิเคชัน (Application Architecture)

- **ประเภทแอปพลิเคชัน**: Client-Side Static Single-Page Web Application (SPA) พร้อมรองรับ Progressive Web App (PWA: `public/manifest.json` และ `public/sw.js`)
- **ระบบประมวลผล**: ทำงานบนเบราว์เซอร์ของผู้เล่น 100% ไม่ต้องใช้เซิร์ฟเวอร์ฐานข้อมูลภายนอก และไม่ใช้ Runtime AI API
- **ไม่ต้องตั้งค่าตัวแปรสภาพแวดล้อม (`Environment Variables`)**: Production Build ไม่ต้องใช้ API Key หรือ Secret ใดๆ

---

## 2. ขั้นตอนการสร้างและตรวจสอบ Production Build

```bash
# 1. ตรวจสอบความถูกต้องของ TypeScript
npm run typecheck

# 2. รันชุดทดสอบความพร้อมรุ่น 1.0.0
npm test

# 3. สร้างไฟล์ Production Build
npm run build
```

- **โฟลเดอร์ผลลัพธ์ (Output Directory)**: `dist/`
  - `dist/index.html` — หน้าเริ่มต้นของแอปพลิเคชัน
  - `dist/manifest.json` และ `dist/sw.js` — ไฟล์กำหนดค่า PWA และ Service Worker สำหรับแคชไฟล์สถิต
  - `dist/assets/` — ไฟล์ CSS และ JavaScript ที่ผ่านการ Minify และแยก Chunk เรียบร้อยแล้ว

---

## 3. ข้อกำหนดการโฮสต์และการตั้งค่าเซิร์ฟเวอร์ (Hosting & Routing Requirements)

1. **Static File Hosting**: สามารถโฮสต์โฟลเดอร์ `dist/` บนบริการ Static Web Hosting ใดก็ได้ (เช่น Cloudflare Pages, Vercel, Netlify, GitHub Pages, Firebase Hosting หรือ Nginx/Apache)
2. **HTTPS Requirement**: แนะนำให้ให้บริการผ่าน `HTTPS` เพื่อให้ Service Worker (`sw.js`) และฟีเจอร์การติดตั้ง PWA บนมือถือทำงานได้ครบถ้วน
3. **Cache Policy ที่แนะนำ**:
   - `index.html`, `sw.js`, `manifest.json`: ควรตั้งค่า `Cache-Control: no-cache` เพื่อให้เบราว์เซอร์ตรวจสอบเวอร์ชันใหม่เสมอ
   - `assets/*` (ไฟล์ที่มี Hash ในชื่อไฟล์): สามารถตั้งค่า `Cache-Control: public, max-age=31536000, immutable` ได้

---

## 4. ข้อจำกัดสำคัญเมื่อเปลี่ยนโดเมนหรืออัปเดตเวอร์ชัน (Origin & Update Warnings)

- **ข้อมูลเซฟผูกกับ Origin (Domain + Protocol + Port)**: เนื่องจาก `localStorage` แยกข้อมูลตาม Origin หากมีการย้ายโดเมน (เช่น จาก URL ทดสอบไปยังโดเมนจริง) ข้อมูลเซฟในเครื่องผู้เล่นจะไม่ย้ายตามโดเมนโดยอัตโนมัติ ผู้เล่นต้องกด **ส่งออกเซฟ (Export JSON)** จากโดเมนเดิม แล้วนำไฟล์ไป **นำเข้าเซฟ (Import JSON)** บนโดเมนใหม่
- **การอัปเดตเวอร์ชันบนโดเมนเดิม**: เมื่ออัปเดต Build ใหม่บนโดเมนเดิม ข้อมูลเซฟเดิมของผู้เล่นจะยังคงอยู่ครบถ้วน และ `Phase88SaveAndSettingsEngine` จะสำรองเซฟก่อนอัปเกรดโครงสร้างให้อัตโนมัติ
