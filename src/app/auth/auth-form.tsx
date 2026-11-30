"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Camera, Lock, Trophy } from "lucide-react";
import { Button } from "@/components/arc/button/button";
import { Input } from "@/components/arc/input/input";
import { PasswordField } from "@/components/arc/password-field/password-field";
import { Logo } from "@/components/site/brand";
import styles from "./auth.module.css";

type Err = { error?: string; field?: string };
const COPY = {
  login: { title: "Welcome Back", sub: "Log in to count reps and climb the board.", cta: "Log In", alt: ["New here?", "Create an account", "/signup"] },
  signup: { title: "Create Your Account", sub: "Free, and it takes under a minute.", cta: "Sign Up", alt: ["Already have an account?", "Log in", "/login"] },
} as const;
const POINTS: [typeof Camera, string][] = [[Camera, "The camera counts every clean rep"], [Lock, "Video stays on your phone"], [Trophy, "Daily, weekly and all-time boards"]];

export default function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const [err, setErr] = useState<Err>({});
  const [busy, setBusy] = useState(false);
  const signup = mode === "signup";
  const c = COPY[mode];

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setErr({});
    try {
      const body = JSON.stringify(Object.fromEntries(new FormData(e.currentTarget)));
      const r = await fetch(`/api/auth/${mode}`, { method: "POST", headers: { "Content-Type": "application/json" }, body });
      if (r.ok) { router.replace("/home"); return; }
      setErr(await r.json().catch(() => ({ error: "Something went wrong. Please try again." })));
    } catch {
      setErr({ error: "Could not reach the server. Check your connection and try again." });
    }
    setBusy(false);
  }
  const on = (f: string) => (err.field === f ? err.error : undefined);

  return (
    <main id="main" className={styles.shell}>
      <aside className={styles.aside}>
        <Logo />
        <div className={styles.pitch}>
          <h2 className={styles.pitchTitle}>Do the push-ups. Let the camera count.</h2>
          <ul className={styles.points}>{POINTS.map(([Icon, t]) => <li key={t}><Icon size={16} strokeWidth={1.75} aria-hidden="true" />{t}</li>)}</ul>
        </div>
        <p className={styles.fine}>Built with Arc UI</p>
      </aside>
      <div className={styles.side}>
        <form className={styles.panel} onSubmit={submit} noValidate>
          <span className={styles.mobileLogo}><Logo /></span>
          <header className={styles.head}>
            <h1 className={styles.title}>{c.title}</h1>
            <p className={styles.sub}>{c.sub}</p>
          </header>
          <div className={styles.fields}>
            {signup && (
              <div className={styles.pair}>
                <Input label="First name" name="firstName" autoComplete="given-name" error={on("firstName")} />
                <Input label="Last name" name="lastName" autoComplete="family-name" error={on("lastName")} />
              </div>
            )}
            <Input label="Mobile number" name="phone" type="tel" inputMode="tel" placeholder="09123456789" autoComplete="tel" description={on("phone") ? undefined : "Iranian mobile numbers, 11 digits starting with 09"} error={on("phone")} />
            <PasswordField label="Password" name="password" autoComplete={signup ? "new-password" : "current-password"} description={on("password") ?? (signup ? "At least 8 characters" : undefined)} />
          </div>
          {err.error && !err.field && <p className={styles.alert} role="alert">{err.error}</p>}
          <Button type="submit" size="lg" loading={busy}>{c.cta}</Button>
          <p className={styles.alt}>{c.alt[0]} <Link className="link" href={c.alt[2]}>{c.alt[1]}</Link></p>
        </form>
      </div>
    </main>
  );
}
