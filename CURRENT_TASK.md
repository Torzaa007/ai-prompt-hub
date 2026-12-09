# CURRENT_TASK — AI Prompt Hub
อัปเดตล่าสุด: 2026-12-08

## สถานะ
- [x] Figma: เพิ่มส่วน body ในหน้า Work Detail (Light/Dark), สร้างหน้า 404 — Light (accent + Display มีอยู่แล้วในไฟล์)
- [x] สร้างโปรเจกต์ Next.js 16.5 + Tailwind v4 + papaparse + next-themes (ติดตั้งใน node_modules ของโปรเจกต์)
- [x] เขียนโค้ดครบทุกหน้า (Home, Works, Detail, About, 404) + API revalidate + sitemap/robots
- [x] build / tsc / eslint ผ่าน; ทดสอบด้วย curl: redirect `/`, 404 จริง (slug ผิด + path ผิด), API 401, hreflang, JSON-LD, og:image ทุกหน้า
- [x] favicon `app/icon.svg`, รูปแชร์สำรอง `app/[locale]/opengraph-image.tsx` (อังกฤษ — ฟอนต์ OG ไม่มีไทย), ลบไฟล์ template ใน `public/`
- [x] แก้ dev overlay: Insight params → `instant = false` ในหน้า Detail; Console Error script ของ next-themes → `scriptProps` ใน Providers; ซ่อนปุ่ม N → `devIndicators: false`
- [x] แปลงคลัง 200 prompt (ภาพ 100 + วิดีโอ 100) → `sheet-template/works.csv`
      - slug `img-001…img-100`, `vid-001…vid-100`; featured = img-001, vid-001, img-031; date ทุกแถว 2026-12-07; aspect 9:16
      - ไม่มี env → เว็บอ่าน `sheet-template/works.csv` เอง (localhost); ถ้าอ่านไม่ได้ใช้ `lib/sample-data.ts`
      - สคริปต์แปลง: `F:\Temp\claude\s\005703575920\scratchpad\convert-library.cjs` (scratchpad อาจถูกล้าง)
      - ไฟล์ต้นฉบับ: `C:\Users\LOQ\Downloads\คลัง_200_Prompt_…(Prompt ภาพ 100) (1).csv` และ `(Prompt วิดีโอ 100).csv`
- [x] 2026-12-07 ลบส่วน "ผลงานเด่น" หน้า Home; ซ่อนสถิติ Tools ถ้าไม่มีชื่อเครื่องมือ
- [x] 2026-12-08 เปลี่ยนเนื้อหาเป็นชีต MonAff 7 แถว (V0001–V0007) ไม่ใช้รูป/วิดีโอแล้ว → ลิงก์ไปโพสต์ต้นทาง
      - คอลัมน์ใหม่ `source_url` (คลิป FB) + `page_url` (เพจ); การ์ดมีลิงก์ "ดูต้นทาง ↗", หน้า Detail มีปุ่ม "ดูคลิปต้นทาง / ไปที่เพจ"
      - การ์ดไม่มีรูป → แสดงต้น prompt แทน
      - คลัง 200 เดิมสำรองที่ `sheet-template/_backup-200-prompts.csv`; สคริปต์แปลง `scratchpad/convert-monaff.cjs`
      - 2026-12-09 รับ MonAff ver ใหม่: V0004 แก้ prompt + ลิงก์แล้ว (tags warehouse, best-seller); ยังสะกด "ชวัญ", "ปฎิทิน" ตามต้นฉบับ
      - อัปเดต: รัน convert-monaff.cjs <csv> <project> แล้ว merge.cjs <project> (รวมกับ _backup-200-prompts.csv)
- [x] 2026-12-09 การ์ดใหม่: ชื่อขึ้นก่อน → กล่อง prompt (ไม่มีป้ายทับ) → ปุ่ม "ดูคลิปต้นทาง ↗" + "คัดลอก prompt"
- [x] 2026-12-09 รวมข้อมูล 207 แถว = MonAff 7 (มี source_url, ขึ้นก่อนเพราะวันที่ใหม่กว่า) + คลัง 200 เดิม (ไม่มีลิงก์ต้นทาง); หัวข้อ About เปลี่ยนเป็น "บริการที่มี"
- [x] 2026-12-09 เว็บเป็นแหล่งรวม prompt ไม่รับทำงาน: แก้ข้อความ contact band, ปุ่ม "ติดต่อเรา", bio + services ใน profile.csv/sample-data
- [x] 2026-12-09 ตัดช่องทางติดต่อทั้งหมด (แถบติดต่อหน้าแรก, ส่วน Contact + ปุ่มใน About, ลิงก์ใน Footer, แถว email/line/youtube/instagram/facebook/x ใน profile); ตัด CV; ซ่อนกรอบรูป About เมื่อไม่มี avatar_url
- [x] 2026-12-09 headline/intro แบบ A (แก้ในชีตแล้ว + template + OG image)
- [x] 2026-12-09 ลูกเล่น/transition (CSS ล้วน ไม่เพิ่ม package): fade เปลี่ยนหน้า (template.tsx), หัวข้อไล่ขึ้นทีละบรรทัด (.stagger), เลื่อนแล้วโผล่ (.reveal), แถบความคืบหน้าบนสุด, header ติดบน+เบลอ, hover การ์ด (ขอบเข้ม+เส้น accent), ลูกศรปุ่มขยับ, ปุ่มคัดลอกเด้ง+เครื่องหมายถูก, ปิดทั้งหมดเมื่อ reduce motion
- [x] 2026-12-09 หน้าผลงานทั้งหมดเป็นรายการแถวเดียว (components/WorkRow.tsx): ประเภท | ชื่องาน | ดูคลิปต้นทาง | คัดลอก prompt; โหลดเพิ่มทีละ 20; หน้าแรก/ผลงานที่เกี่ยวข้องยังเป็นการ์ด
- [ ] ผู้ใช้ตรวจหน้าตาที่ http://localhost:3000 แล้วส่งจุดแก้ (ผมยังไม่ได้เห็นหน้าจริง)
- [ ] ผู้ใช้บอกชื่อเครื่องมือ AI ที่ใช้ → เติมคอลัมน์ `tool` / `tool_version` ทั้ง 200 แถว
- [ ] รูปโปรไฟล์ (รูปผลงานไม่ใช้แล้ว)
- [ ] profile จริง: ชื่อ, headline, intro (ยังพูดถึง "ผลงาน/เครื่องมือ"), bio, services
- [x] 2026-12-09 Google Sheet สร้างแล้ว (แท็บ works gid=1841218395, profile gid=486793710) → ลิงก์ CSV อยู่ใน `.env.local`; ตรวจแล้วข้อมูลชีตตรงกับ works.csv 207 แถว; build อ่านจากชีตได้
      - จากนี้แก้ข้อมูลที่ชีตเท่านั้น (sheet-template/ เป็นแค่ต้นแบบ)
- [ ] Commit + GitHub (รอผู้ใช้สั่ง) → Deploy Vercel (ต้องตั้ง env 4 ตัว; บน Vercel ไม่มี env = ไม่มีข้อมูลที่อัปเดตได้)
- [ ] ตรวจ 360/768/1440 + Lighthouse (เป้า 90/95/95) หลัง deploy

## การตัดสินใจ (จากผู้ใช้)
- type อิงคลัง CSV: image / video (+ text ตามบรีฟ) ตัด Music/Suno
- รองรับสื่อแนวตั้ง 9:16: คอลัมน์ `aspect` + YouTube Shorts = แนวตั้งอัตโนมัติ
- ทำเพิ่มจาก Figma: Sort ใหม่/เก่า (`?sort=old`), โหลดเพิ่มทีละ 9, ผลงานที่เกี่ยวข้อง 3 ชิ้น
- ปิดปุ่ม dev N ในโปรเจกต์ (ทาง 2)
- ใช้คลัง 200 prompt เป็นเนื้อหา แบบใส่ทั้งหมดแล้วทยอยเติมรูป (ทางเลือก C)

## ค่าที่ผมเลือกเอง (ผู้ใช้ยังไม่ได้ยืนยัน)
- เลือกหลายแท็ก = ต้องมีครบทุกแท็ก (AND), URL `?tag=a,b`
- เบราว์เซอร์ภาษาอื่น → `/th` (ตามบรีฟ)
- ผลงานที่เกี่ยวข้อง: tool เดียวกัน +2, แท็กซ้ำ +1 ต่อแท็ก
- ปุ่มหน้าแรก "เกี่ยวกับเรา" (Figma เขียน "เกี่ยวกับผม")

## หมายเหตุเทคนิค
- Next 16.5: `proxy.ts` (แทน middleware), Cache Components (`'use cache'` + cacheLife 300s + cacheTag works/profile); อ่าน docs ใน `node_modules/next/dist/docs/` ก่อนแก้
- ข้อมูลทั้งหมดผ่าน `lib/sheets.ts` ที่เดียว
- หน้า Works ส่ง prompt ทั้ง 200 ไปเบราว์เซอร์ (ใช้ค้นหา/คัดลอก) ~22KB gzip; HTML สำรองวาดแค่ 9 การ์ดแรก
- ถ้าดึงชีตไม่ได้ ใช้ข้อมูลรอบล่าสุดใน memory ของ instance (บน Vercel อาจว่างถ้า instance ใหม่)
- Node local 20.16 < 20.19 ที่ ESLint 10 ต้องการ (แค่คำเตือน) แนะนำ Node 22 LTS
- dev server: `npm run dev` → http://localhost:3000
