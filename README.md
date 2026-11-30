# پوش‌آپ آرنا

وب‌سایت رقابت پوش‌آپ: ثبت‌نام با شماره موبایل، شمارش خودکار با دوربین (MediaPipe، همه‌چیز در مرورگر)، جدول رتبه‌بندی روزانه، هفتگی و کلی.

Next.js 15، Neon Postgres، طراحی با [Arc](https://uiarc.dev).

## راه‌اندازی محلی
1. `npm install` (فایل‌های WASM و مدل را خودکار آماده می‌کند)
2. اجزای Arc را یک بار نصب و کامیت کن:
   `npx shadcn@latest add @uiarc/button @uiarc/input @uiarc/password-field @uiarc/segmented-control @uiarc/hero-section`
3. `.env.example` را به `.env.local` کپی و پر کن.
4. `npm run migrate` و بعد `npm run dev`

## دیپلوی روی Vercel
- در Storage یک دیتابیس Neon وصل کن (`DATABASE_URL` خودکار ست می‌شود) و `AUTH_SECRET` را در Environment Variables بگذار.
- اسکریپت `build` قبل از `next build` فایل `schema.sql` را روی دیتابیس اجرا می‌کند، پس هر دیپلوی جدول‌ها را می‌سازد یا به‌روز می‌کند. برای تغییر دیتابیس، دستور idempotent (مثل `IF NOT EXISTS` یا `ADD COLUMN IF NOT EXISTS`) به `schema.sql` اضافه کن.
- نکته: Preview deployها هم به همان دیتابیسی وصل‌اند که برای آن محیط تنظیم کرده‌ای. اگر نمی‌خواهی Preview روی دیتابیس اصلی migrate کند، برای Preview یک branch جدا در Neon بساز.

## تست
`npm test` منطق شمارش را با لندمارک ساختگی تست می‌کند.
