"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LogOut } from "lucide-react";
import { Avatar } from "@/components/arc/avatar/avatar";
import { Button } from "@/components/arc/button/button";
import { Logo } from "@/components/site/brand";
import styles from "./home.module.css";

export function TopBar({ name }: { name: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function logout() {
    setBusy(true);
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => null);
    router.replace("/");
    router.refresh();
  }
  return (
    <header className={`page ${styles.bar}`}>
      <Logo href="/home" />
      <div className={styles.barEnd}>
        <span className={styles.who}><Avatar name={name} size="sm" /><span className={styles.whoName}>{name}</span></span>
        <Button variant="secondary" size="sm" loading={busy} onClick={logout}><LogOut size={16} strokeWidth={1.75} aria-hidden="true" />Log Out</Button>
      </div>
    </header>
  );
}
