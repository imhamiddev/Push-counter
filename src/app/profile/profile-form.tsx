"use client";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/arc/button/button";
import { Input } from "@/components/arc/input/input";
import { NAME_MAX, cleanName, nameError } from "@/lib/validation";
import styles from "./profile.module.css";

export default function ProfileForm({ name, phone }: { name: string; phone: string }) {
  const router = useRouter();
  const [err, setErr] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErr(undefined);
    setSaved(false);
    const next = cleanName(new FormData(e.currentTarget).get("name"));
    const bad = nameError(next);
    if (bad) { setErr(bad); return; }
    setBusy(true);
    try {
      const r = await fetch("/api/profile", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: next }) });
      if (r.ok) { setSaved(true); router.refresh(); }
      else setErr((await r.json().catch(() => null))?.error ?? "Could not save. Please try again.");
    } catch {
      setErr("Could not reach the server. Check your connection and try again.");
    }
    setBusy(false);
  }

  return (
    <form className={styles.card} onSubmit={submit} onChange={() => setSaved(false)} noValidate>
      <h2 className={styles.cardTitle}>Your details</h2>
      <Input label="Name" name="name" defaultValue={name} autoComplete="name" lang="en" maxLength={NAME_MAX + 10} description={err ? undefined : "English letters only. Other athletes see this on the board."} error={err} />
      <Input label="Mobile number" value={phone} readOnly description="Your number is your login and can't be changed here." />
      <Button type="submit" loading={busy}>{saved ? "Saved" : "Save changes"}</Button>
    </form>
  );
}
