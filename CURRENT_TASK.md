# CURRENT_TASK — AI Prompt Hub
อัปเดตล่าสุด: 2026-12-09

## ภาพรวมตอนนี้
- **เว็บจริง:** https://ai-prompt-hub-iota.vercel.app (Vercel, deploy อัตโนมัติเมื่อ push)
- **โค้ด:** GitHub `Torzaa007/ai-prompt-hub` (Private), branch `master`
- **ข้อมูล:** Google Sheet `1MT6mLFncDJ0cOqTkkT64FqqUmwthe_PkAn3D6Ih2fa8`
  - แท็บ `works` (gid=1841218395) 207 แถว, แท็บ `profile` (gid=486793710)
  - แก้ข้อมูลที่ชีตเท่านั้น → เว็บอัปเดตเองใน ~5 นาที หรือเปิด `/api/revalidate?secret=…` (รหัสอยู่ใน Vercel env)
  - `sheet-template/` เป็นแค่ต้นแบบ ไม่ต้องแก้แล้ว
- **Env (Vercel Production):** `SHEET_WORKS_CSV_URL`, `SHEET_PROFILE_CSV_URL`, `REVALIDATE_SECRET` (Secret), `NEXT_PUBLIC_SITE_URL` (Config) — local อยู่ใน `.env.local` (ไม่ commit)
- **ขั้นตอนแก้โค้ด:** แก้ → `npm run build` ผ่าน → commit → `git push` → Vercel deploy เอง

## เนื้อหา
- 207 prompt = MonAff 7 ตัว (V0001–V0007 มี `source_url` คลิป FB + `page_url` เพจ) + คลังเดิม 200 ตัว (img-001…, vid-001… ไม่มีลิงก์ต้นทาง)
- ไม่ใช้รูป/วิดีโอบนเว็บ → ลิงก์ไปโพสต์ต้นทางแทน
- คำที่ใช้บนเว็บ: "Prompt" ทั้งหมด (ไม่ใช้ "ผลงาน/Works"); URL ยังเป็น `/works` (ผู้ใช้ยืนยันไม่เปลี่ยน)
- ข้อมูลที่ยังไม่สมบูรณ์ (ไม่บังคับ): V0001–V0007 ไม่มี `title_en`, `body_th`; V0001/V0004 ไม่มี category; สะกด "ชวัญ", "ปฎิทิน" ตามต้นฉบับ; `date` เป็นวันที่นำเข้า

## หน้าตา / ฟีเจอร์ที่ทำแล้ว
- หน้าแรก: Hero (headline/intro แบบ A จากชีต) + สถิติ + Prompt ล่าสุด 6 การ์ด (ไม่มีส่วนผลงานเด่น ไม่มีแถบติดต่อ)
- Prompt ทั้งหมด (`/works`): รายการแถวเดียว `components/WorkRow.tsx` = ประเภท | ชื่อ | ดูคลิปต้นทาง ↗ | คัดลอก prompt; ค้นหา/กรอง/เรียง; โหลดเพิ่มทีละ 20; ตัวกรอง Tool ซ่อนเอง (ไม่มีข้อมูล)
- การ์ด (หน้าแรก, Prompt ที่เกี่ยวข้อง): ชื่อขึ้นก่อน → กล่องต้น prompt → ปุ่มดูคลิปต้นทาง + คัดลอก
- รายละเอียด: ปุ่มดูคลิปต้นทาง / ไปที่เพจ, กล่อง prompt + คัดลอก, prev/next, Prompt ที่เกี่ยวข้อง, JSON-LD
- About: bio + บริการที่มี (ไม่มีช่องทางติดต่อ ไม่มี CV; กรอบรูปซ่อนจนกว่าจะใส่ `avatar_url`)
- Footer: ลิขสิทธิ์อย่างเดียว
- Motion (CSS ล้วน ท้าย `app/globals.css`): fade เปลี่ยนหน้า (`app/[locale]/template.tsx`), `.stagger`, `.reveal` (scroll-driven), แถบ progress บนสุด, header sticky+blur, hover การ์ด/แถว, ปุ่มคัดลอกเด้ง+✓; ปิดเมื่อ reduce motion
- `text-wrap: pretty/balance` กันคำไทยค้างบรรทัด

## งานที่เหลือ
- [ ] ผู้ใช้ตรวจหน้าตาบนเว็บจริง (มือถือ + คอม) แล้วส่งจุดแก้ — ผมยังไม่เคยเห็นหน้าจริงด้วยตา
- [ ] ตรวจ Lighthouse (เป้า 90/95/95) + responsive 360/768/1440
- [ ] (ถ้าต้องการ) `avatar_url` โลโก้/รูปประจำเว็บ
- [ ] (ถ้าต้องการ) ต่อท้ายลิงก์ต้นทางตอนคัดลอก prompt — ยังไม่ได้คำตอบ
- [ ] (ถ้าต้องการ) โดเมนของตัวเอง → ต้องเปลี่ยน `NEXT_PUBLIC_SITE_URL` + Redeploy

## การตัดสินใจ (จากผู้ใช้)
- type: image / video (+ text) ตัด Music
- ไม่ใช้รูป/วิดีโอ ลิงก์ไปต้นทางแทน; รวม 207 ตัว (7 ใหม่ + 200 เดิม)
- เว็บเป็นแหล่งรวม prompt: ไม่มีช่องทางติดต่อ, ไม่มี CV, ไม่บอกว่า "ไม่รับทำงาน"
- ไม่ใส่ชื่อเครื่องมือ AI
- ใช้คำว่า Prompt ทั้งเว็บ แต่ URL `/works` เหมือนเดิม
- ปิดปุ่ม dev N (`devIndicators: false`)
- ภาษาเริ่มต้น th เสมอ ไม่ดูภาษาเบราว์เซอร์ (จำ EN เฉพาะคนที่กดสลับเอง, cookie NEXT_LOCALE)
- โทนสว่างเป็นค่าเริ่มต้น ไม่ตามระบบ (`defaultTheme="light"`, `enableSystem={false}`)

## ค่าที่ผมเลือกเอง (ผู้ใช้ยังไม่ได้ยืนยัน)
- เลือกหลายแท็ก = AND, URL `?tag=a,b`
- Prompt ที่เกี่ยวข้อง: tool เดียวกัน +2, แท็กซ้ำ +1 ต่อแท็ก
- category/tags ของ V0001–V0007 เดาจากเนื้อหา prompt

## หมายเหตุเทคนิค
- Next 16.5: `proxy.ts` (แทน middleware), Cache Components (`'use cache'` + cacheLife 300s + cacheTag works/profile); อ่าน docs ใน `node_modules/next/dist/docs/` ก่อนแก้
- ข้อมูลทั้งหมดผ่าน `lib/sheets.ts` ที่เดียว (คอลัมน์ใหม่ `source_url`, `page_url`)
- Figma (อ้างอิงดีไซน์เดิม): https://www.figma.com/design/xOO94brqI8T2uq9wfLUx9Y
- สคริปต์แปลงข้อมูลอยู่ใน scratchpad (อาจถูกล้าง — ไม่จำเป็นแล้วเพราะข้อมูลอยู่ในชีต): `convert-monaff.cjs`, `merge.cjs`, `check.cjs`
- Node local 20.16 < 20.19 ที่ ESLint 10 ต้องการ (แค่คำเตือน) แนะนำ Node 22 LTS
- dev server: `npm run dev` → http://localhost:3000 (เปิดใหม่ทุกครั้งที่แก้ `.env.local`)
