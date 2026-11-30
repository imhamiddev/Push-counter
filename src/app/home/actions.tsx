"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Logout } from "react-iconly";
import { Button } from "@/components/arc/button/button";

export function StartButton() {
  const r = useRouter();
  return <Button size="lg" onClick={() => r.push("/push")}>شروع شمارش</Button>;
}
export function LogoutButton() {
  const r = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <Button variant="ghost" loading={busy} onClick={async () => { setBusy(true); await fetch("/api/auth/logout", { method: "POST" }); r.replace("/"); }}>
      <Logout set="light" size={20} primaryColor="currentColor" /> خروج
    </Button>
  );
}
