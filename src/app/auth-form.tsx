"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/arc/button/button";
import { Input } from "@/components/arc/input/input";
import { PasswordField } from "@/components/arc/password-field/password-field";
import { Logo } from "./logo";

type Err = { error?: string; field?: string };

export default function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const [err, setErr] = useState<Err>({});
  const [busy, setBusy] = useState(false);
  const signup = mode === "signup";

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setErr({});
    const body = JSON.stringify(Object.fromEntries(new FormData(e.currentTarget)));
    const r = await fetch(`/api/auth/${mode}`, { method: "POST", headers: { "Content-Type": "application/json" }, body });
    if (r.ok) { router.replace("/home"); return; }
    setErr(await r.json().catch(() => ({ error: "خطایی رخ داد. دوباره تلاش کن." })));
    setBusy(false);
  }
  const on = (f: string) => (err.field === f ? err.error : undefined);

  return (
    <main className="shell">
      <aside className="aside on-mat"><Logo /><div><h2>پوش‌آپ بزن، دوربین می‌شمارد</h2><p>تکرارهای درست در جدول رتبه‌بندی ثبت می‌شوند و ویدیو از گوشی‌ات بیرون نمی‌رود.</p></div><span /></aside>
      <div className="formside"><form className="card" onSubmit={submit} noValidate>
        <span className="mobile-logo"><Logo /></span>
        <h1>{signup ? "ساخت حساب" : "ورود"}</h1>
        {signup && <Input label="نام" name="firstName" autoComplete="given-name" error={on("firstName")} />}
        {signup && <Input label="نام خانوادگی" name="lastName" autoComplete="family-name" error={on("lastName")} />}
        <Input label="شماره موبایل" name="phone" type="tel" inputMode="tel" dir="ltr" placeholder="09123456789" autoComplete="tel" error={on("phone")} />
        <PasswordField label="رمز عبور" name="password" autoComplete={signup ? "new-password" : "current-password"} description={on("password") ?? (signup ? "حداقل ۸ کاراکتر" : undefined)} />
        {err.error && !err.field && <p className="danger" role="alert">{err.error}</p>}
        <Button type="submit" size="lg" loading={busy}>{signup ? "ثبت‌نام" : "ورود"}</Button>
        <p className="muted">
          {signup ? "حساب داری؟ " : "حساب نداری؟ "}
          <Link className="link" href={signup ? "/login" : "/signup"}>{signup ? "ورود" : "ثبت‌نام"}</Link>
        </p>
      </form></div>
    </main>
  );
}
