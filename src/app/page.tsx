import Link from "next/link";
import { redirect } from "next/navigation";
import { Bone, Camera, Check, ChevronDown, Lock, Smartphone, Trophy, TriangleAlert, type LucideIcon } from "lucide-react";
import { getUser } from "@/lib/auth";
import { BodyLineFig, HandsFig, HeroFrame, PhoneSetupFig } from "./figures";
import { Logo } from "./logo";
import "./landing.css";

const FACTS: [LucideIcon, string][] = [[Smartphone, "فقط مرورگر گوشی"], [Lock, "ویدیو ارسال نمی‌شود"], [Check, "رایگان"]];
const WHY: [LucideIcon, string, string][] = [
  [Camera, "دوربین می‌شمارد", "گوشی را روبه‌رویت بگذار و پوش‌آپ بزن. نیازی نیست به صفحه دست بزنی."],
  [Bone, "اسکلت روی تصویر", "شانه، آرنج، مچ، کمر و پا روی تصویر خط می‌خورند تا ببینی دوربین دقیقاً چه چیزی را می‌بیند."],
  [TriangleAlert, "اشتباه همان لحظه اعلام می‌شود", "کمر افتاده، پایین نرفتن کامل یا حرکت خیلی سریع پیام می‌گیرد و آن تکرار شمرده نمی‌شود."],
  [Trophy, "جدول روزانه، هفتگی و کلی", "با دوستانت رقابت کن. فقط تکرارهای درست در جدول می‌نشینند."],
  [Lock, "تصویر از گوشی بیرون نمی‌رود", "پردازش داخل مرورگر انجام می‌شود و فقط تعداد تکرارها ذخیره می‌شود."],
];
const STEPS: [React.ReactNode, string, string][] = [
  [<PhoneSetupFig key="a" />, "گوشی را روی زمین بگذار", "گوشی را عمودی و روبه‌روی سرت بگذار، حدود یک و نیم تا دو متر دورتر، تا از دست‌ها تا پاها در تصویر باشد."],
  [<HandsFig key="b" />, "دست‌ها را زیر شانه‌ها بگذار", "کف دست‌ها روی زمین، هم‌عرض شانه و انگشت‌ها رو به جلو. مچ‌ها دقیقاً زیر شانه‌ها باشند."],
  [<BodyLineFig key="c" />, "بدن را صاف نگه دار", "از سر تا پاشنه یک خط صاف بساز. آرنج‌ها را تا زیر ۱۰۰ درجه خم کن و کامل صاف کن."],
];
const FAQ: [string, string][] = [
  ["آیا ویدیوی من ذخیره می‌شود؟", "نه. تصویر فقط روی گوشی خودت پردازش می‌شود و جایی ارسال نمی‌شود. فقط تعداد تکرارها و زمان تمرین ثبت می‌شود."],
  ["چه تکراری شمرده می‌شود؟", "تکراری که بدنت صاف باشد، هر دو آرنج به‌اندازه کافی خم شوند و بعد کامل صاف شوند. تکرار نیمه‌کاره یا خیلی سریع شمرده نمی‌شود."],
  ["گوشی را کجا بگذارم؟", "عمودی روی زمین، تکیه‌داده به دیوار یا یک بطری، روبه‌روی سرت. هرچه کل بدن بهتر دیده شود، شمارش دقیق‌تر است."],
  ["روی کدام مرورگرها کار می‌کند؟", "روی نسخه‌های جدید کروم، سافاری و فایرفاکس گوشی. فقط باید اجازه‌ی استفاده از دوربین را بدهی."],
];

export default async function Landing() {
  if (await getUser()) redirect("/home");
  return (
    <div className="lp">
      <section className="on-mat hero">
        <div className="wrap">
          <header className="nav" style={{ gridColumn: "1 / -1" }}>
            <Logo />
            <nav aria-label="بخش‌ها"><a href="#why">ویژگی‌ها</a><a href="#setup">راهنمای شروع</a><a href="#faq">سؤال‌ها</a></nav>
            <div className="act"><Link className="btn sm line-light" href="/login">ورود</Link><Link className="btn sm tape" href="/signup">ثبت‌نام</Link></div>
          </header>
          <div>
            <h1>هر روز یک پوش‌آپ بیشتر</h1>
            <p className="lead">دوربین گوشی را روبه‌رویت بگذار و پوش‌آپ بزن. تکرارهای درست شمرده می‌شوند و اگر فرم بدنت خراب شد، همان لحظه می‌فهمی.</p>
            <div className="cta"><Link className="btn tape" href="/signup">شروع رایگان</Link><a className="btn line-light" href="#setup">گوشی را چطور بگذارم؟</a></div>
            <ul className="facts">{FACTS.map(([I, t]) => <li key={t}><I size={18} aria-hidden />{t}</li>)}</ul>
          </div>
          <div className="frame"><HeroFrame /></div>
        </div>
      </section>

      <section className="sec" id="why"><div className="wrap why">
        <div><h2>فقط تکرار درست شمرده می‌شود</h2><p className="sub">شمارنده، فرم بدن را هم می‌سنجد؛ برای همین عددی که می‌بینی واقعاً پوش‌آپ کامل است.</p></div>
        <ul className="rows">{WHY.map(([I, t, d]) => <li key={t}><span className="ic"><I size={22} aria-hidden /></span><div><h3>{t}</h3><p>{d}</p></div></li>)}</ul>
      </div></section>

      <section className="sec setup" id="setup"><div className="wrap">
        <div className="head"><h2>قبل از اولین تکرار، سه چیز را بچین</h2><p className="sub">بیشتر خطاها از جای گوشی و حالت دست‌ها می‌آید، نه از خود حرکت.</p></div>
        <ol className="steps">{STEPS.map(([fig, t, d]) => <li key={t}><div><div className="num" /><h3>{t}</h3><p>{d}</p></div><div className="fig">{fig}</div></li>)}</ol>
      </div></section>

      <section className="sec" id="faq"><div className="wrap faq-wrap">
        <div><h2>سؤال‌های رایج</h2></div>
        <div className="faq">{FAQ.map(([q, a]) => <details key={q}><summary>{q}<ChevronDown size={20} aria-hidden /></summary><p>{a}</p></details>)}</div>
      </div></section>

      <section className="on-mat final"><div className="wrap">
        <div><h2>امروز اولین عدد را ثبت کن</h2><p>ثبت‌نام با شماره موبایل، کمتر از یک دقیقه.</p></div>
        <Link className="btn tape" href="/signup">ساخت حساب رایگان</Link>
      </div></section>

      <footer className="foot"><div className="wrap">
        <div className="cols">
          <div><Logo /><p>شمارش پوش‌آپ با دوربین گوشی، همراه با بررسی لحظه‌ای فرم بدن.</p></div>
          <div><h4>صفحه‌ها</h4><ul><li><a href="#why">ویژگی‌ها</a></li><li><a href="#setup">راهنمای شروع</a></li><li><a href="#faq">سؤال‌های رایج</a></li></ul></div>
          <div><h4>حساب</h4><ul><li><Link href="/signup">ثبت‌نام</Link></li><li><Link href="/login">ورود</Link></li></ul></div>
        </div>
        <div className="copy">© ۱۴۰۵ پوش‌آپ آرنا</div>
      </div></footer>
    </div>
  );
}
