import Link from "next/link";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { BodyLineFig, HeroPhone } from "./figures";
import "./landing.css";

const FEATURES = [
  ["📷", "شمارش خودکار با دوربین", "گوشی را روبه‌رویت بگذار؛ هر تکرار کامل خودکار شمرده می‌شود، بدون دست‌زدن به صفحه."],
  ["🦴", "اسکلت بدن روی تصویر", "مفصل‌های شانه، آرنج، مچ، کمر و پا زنده روی دوربین کشیده می‌شوند تا ببینی سیستم چه می‌بیند."],
  ["⚠️", "اشتباه را همان لحظه می‌گوید", "کمر افتاده، پایین نرفتن کامل یا حرکت خیلی سریع؟ بلافاصله پیام می‌گیری و آن تکرار شمرده نمی‌شود."],
  ["🏆", "جدول رتبه‌بندی", "رقابت روزانه، هفتگی و کلی با دوستانت. فقط تکرارهای با فرم درست حساب می‌شوند."],
  ["🔒", "حریم خصوصی کامل", "پردازش تصویر کاملاً داخل مرورگر انجام می‌شود. هیچ ویدیویی ارسال یا ذخیره نمی‌شود."],
  ["⚡", "بدون نصب، رایگان", "فقط یک مرورگر و یک گوشی. ثبت‌نام با شماره موبایل و شروع تمرین در چند ثانیه."],
];
const STEPS = [
  ["۱", "ثبت‌نام کن", "با شماره موبایل حساب بساز. کمتر از یک دقیقه طول می‌کشد."],
  ["۲", "گوشی را بگذار", "گوشی را عمودی روی زمین، روبه‌روی سرت بگذار تا تمام بدن دیده شود."],
  ["۳", "پوش‌آپ بزن", "حالت پلانک بگیر، شروع کن و شمارش و بازخورد لحظه‌ای را ببین."],
];
const FAQ = [
  ["دوربین چه چیزی را می‌بیند و آیا ویدیو ذخیره می‌شود؟", "پردازش کاملاً روی گوشی خودت انجام می‌شود. هیچ تصویر یا ویدیویی به سرور ارسال یا ذخیره نمی‌شود؛ فقط تعداد تکرارها ثبت می‌شود."],
  ["گوشی را کجا و چطور بگذارم؟", "گوشی را عمودی، روی زمین و تکیه‌داده به دیوار یا یک بطری، حدود ۱٫۵ تا ۲ متر جلوی سرت بگذار. باید از دست‌ها تا پاها در تصویر باشد."],
  ["چه تکراری شمرده می‌شود؟", "بدنت صاف باشد، هر دو آرنج به‌اندازه کافی خم شوند و بعد کامل صاف شوند. تکرار نیمه‌کاره یا خیلی سریع شمرده نمی‌شود."],
  ["روی کدام مرورگرها کار می‌کند؟", "روی نسخه‌های جدید کروم، سافاری و فایرفاکس گوشی. فقط باید اجازه استفاده از دوربین را بدهی."],
];

export default async function Landing() {
  if (await getUser()) redirect("/home");
  return (
    <div className="lp">
      <header className="nav"><div className="wrap">
        <Link href="/" className="logo"><i>↑</i>پوش‌آپ آرنا</Link>
        <nav><a href="#features">امکانات</a><a href="#how">نحوه کار</a><a href="#guide">راهنما</a><a href="#faq">سؤالات</a></nav>
        <div className="act"><Link className="btn sm sec" href="/login">ورود</Link><Link className="btn sm pri" href="/signup">شروع رایگان</Link></div>
      </div></header>

      <section className="hero"><div className="wrap">
        <div>
          <span className="pill"><b />شمارش هوشمند با هوش مصنوعی</span>
          <h1>هر روز، <em>یک پوش‌آپ</em> بیشتر</h1>
          <p className="lead">دوربین گوشی‌ات را روشن کن؛ پوش‌آپ‌هایت خودکار شمرده می‌شوند، فرم بدنت لحظه‌به‌لحظه بررسی می‌شود و در جدول رتبه‌بندی با بقیه رقابت می‌کنی.</p>
          <div className="cta"><Link className="btn pri" href="/signup">همین حالا شروع کن</Link><a className="btn sec" href="#how">چطور کار می‌کند؟</a></div>
          <div className="trust"><span>رایگان</span><span>بدون نصب</span><span>ویدیو ذخیره نمی‌شود</span></div>
        </div>
        <div className="phone"><HeroPhone /></div>
      </div></section>

      <section className="stats"><div className="wrap">
        <div><b>۳۳</b><span>نقطه کلیدی بدن</span></div><div><b>۱۵ fps</b><span>تحلیل لحظه‌ای</span></div>
        <div><b>۰</b><span>ویدیوی ذخیره‌شده</span></div><div><b>۱۰۰٪</b><span>رایگان</span></div>
      </div></section>

      <section className="sec" id="features"><div className="wrap">
        <div className="head"><small>امکانات</small><h2>هرچه برای تمرین جدی لازم داری</h2><p>از شمارش دقیق تا اصلاح فرم و رقابت، همه در یک صفحه.</p></div>
        <div className="grid3">{FEATURES.map(([ic, t, d]) => <div className="feat" key={t}><div className="ic">{ic}</div><h3>{t}</h3><p>{d}</p></div>)}</div>
      </div></section>

      <section className="sec alt" id="how"><div className="wrap">
        <div className="head"><small>نحوه کار</small><h2>در سه قدم شروع کن</h2></div>
        <div className="grid3">{STEPS.map(([n, t, d]) => <div className="step" key={n}><div className="n">{n}</div><h3>{t}</h3><p>{d}</p></div>)}</div>
      </div></section>

      <section className="sec" id="guide"><div className="wrap tips">
        <div>
          <small style={{ color: "var(--lime)", fontWeight: 700, fontSize: 13 }}>راهنمای فرم درست</small>
          <h2>فرم درست، تکرار معتبر</h2>
          <ul>
            <li>دست‌ها هم‌عرض شانه و مچ‌ها دقیقاً زیر شانه‌ها.</li>
            <li>بدن یک خط صاف از سر تا پاشنه؛ کمر نیفتد و باسن بالا نرود.</li>
            <li>آرنج‌ها را تا زیر ۱۰۰ درجه خم کن و بعد کامل صاف کن.</li>
            <li>حرکت کنترل‌شده باشد؛ تکرارهای خیلی سریع شمرده نمی‌شوند.</li>
          </ul>
        </div>
        <div className="feat" style={{ padding: 20 }}><BodyLineFig /></div>
      </div></section>

      <section className="sec alt" id="faq"><div className="wrap">
        <div className="head"><small>سؤالات متداول</small><h2>جواب سؤال‌هایت</h2></div>
        <div className="faq">{FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
      </div></section>

      <section className="final sec" style={{ paddingBottom: 0 }}><div className="box">
        <h2>آماده‌ای رکورد بزنی؟</h2><p>حساب بساز و اولین پوش‌آپ‌هایت را همین امروز ثبت کن.</p>
        <Link className="btn pri" href="/signup">ساخت حساب رایگان</Link>
      </div></section>

      <footer className="foot"><div className="wrap">
        <div className="cols">
          <div><div className="logo"><i>↑</i>پوش‌آپ آرنا</div><p>رقابت پوش‌آپ با شمارش خودکار و بررسی فرم بدن، مستقیم در مرورگر گوشی تو.</p></div>
          <div><h4>محصول</h4><ul><li><a href="#features">امکانات</a></li><li><a href="#how">نحوه کار</a></li><li><a href="#guide">راهنمای فرم</a></li></ul></div>
          <div><h4>حساب</h4><ul><li><Link href="/signup">ثبت‌نام</Link></li><li><Link href="/login">ورود</Link></li></ul></div>
          <div><h4>پشتیبانی</h4><ul><li><a href="#faq">سؤالات متداول</a></li></ul></div>
        </div>
        <div className="copy"><span>© ۱۴۰۵ پوش‌آپ آرنا. همه حقوق محفوظ است.</span><span>ساخته‌شده برای آدم‌هایی که تمرین را جدی می‌گیرند</span></div>
      </div></footer>
    </div>
  );
}
