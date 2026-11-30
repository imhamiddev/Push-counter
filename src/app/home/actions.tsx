"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LogOut, Play } from "lucide-react";

export function StartButton() {
  return <Link className="btn tape" href="/push"><Play size={18} aria-hidden />شروع شمارش</Link>;
}
export function LogoutButton() {
  const r = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <button className="btn sm line" disabled={busy} onClick={async () => { setBusy(true); await fetch("/api/auth/logout", { method: "POST" }); r.replace("/"); }}>
      <LogOut size={16} aria-hidden />خروج
    </button>
  );
}
