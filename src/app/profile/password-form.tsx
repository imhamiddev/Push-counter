"use client";
import { useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/arc/button/button";
import { PasswordField } from "@/components/arc/password-field/password-field";
import styles from "./profile.module.css";

export default function PasswordForm() {
  const form = useRef<HTMLFormElement>(null);
  const [err, setErr] = useState<{ error?: string; field?: string }>({});
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErr({}); setSaved(false); setBusy(true);
    const d = new FormData(e.currentTarget);
    try {
      const r = await fetch("/api/profile/password", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ current: d.get("current"), next: d.get("next") }) });
      if (r.ok) { setSaved(true); form.current?.reset(); }
      else setErr(await r.json().catch(() => ({ error: "Could not update the password. Please try again." })));
    } catch {
      setErr({ error: "Could not reach the server. Check your connection and try again." });
    }
    setBusy(false);
  }
  const on = (f: string) => (err.field === f ? err.error : undefined);

  return (
    <form ref={form} className={styles.card} onSubmit={submit} onChange={() => setSaved(false)} noValidate>
      <h2 className={styles.cardTitle}>Password</h2>
      <PasswordField label="Current password" name="current" autoComplete="current-password" description={on("current")} />
      <PasswordField label="New password" name="next" autoComplete="new-password" description={on("next") ?? "At least 8 characters"} />
      {err.error && !err.field && <p className={styles.alert} role="alert">{err.error}</p>}
      <Button type="submit" variant="secondary" loading={busy}>{saved ? "Password updated" : "Update password"}</Button>
    </form>
  );
}
