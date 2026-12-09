# AI Prompt Hub

เว็บรวมผลงาน AI พร้อม prompt (Next.js 16 + Google Sheets + Vercel) เนื้อหาทั้งหมดแก้ใน Google Sheets

## เริ่มใช้งานบนเครื่อง

```bash
npm install
npm run dev        # http://localhost:3000 (ยังไม่มี .env.local จะใช้ข้อมูลตัวอย่าง)
```

## ต่อ Google Sheets

1. สร้าง Google Sheet 1 ไฟล์ มี 2 แท็บชื่อ `works` และ `profile`
2. นำเข้า `sheet-template/works.csv` และ `sheet-template/profile.csv` (File → Import → Replace current sheet) เพื่อได้หัวคอลัมน์ครบ
3. File → Share → Publish to web → เลือกแท็บ `works` + CSV → คัดลอกลิงก์ ทำซ้ำกับ `profile`
4. คัดลอก `.env.example` เป็น `.env.local` แล้วใส่ลิงก์ทั้งสอง + `REVALIDATE_SECRET` + `NEXT_PUBLIC_SITE_URL`

คอลัมน์ที่เพิ่มจากบรีฟ: `aspect` (เช่น `9:16`, `16:9`, `1:1`) ใช้บอกสัดส่วนรูป/วิดีโอ เว้นว่างได้ (YouTube Shorts = 9:16 อัตโนมัติ)
แท็บ `profile` เพิ่ม key `intro` (ข้อความ Hero หน้าแรก) และ `x`

## อัปเดตเว็บ

- อัตโนมัติภายใน ~5 นาทีหลังแก้ชีต
- ทันที: เปิด `/api/revalidate?secret=<REVALIDATE_SECRET>`

## Deploy (Vercel)

push ขึ้น GitHub → Vercel → Add New Project → ใส่ Environment Variables 4 ตัวตาม `.env.example` → Deploy
