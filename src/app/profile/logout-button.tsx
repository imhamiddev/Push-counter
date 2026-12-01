"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LogOut } from "lucide-react";
import { Button } from "@/components/arc/button/button";

export function LogoutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function logout() {
    setBusy(true);
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => null);
    router.replace("/");
    router.refresh();
  }
  return (
    <Button variant="danger" size="lg" loading={busy} onClick={logout}>
      <LogOut size={16} strokeWidth={1.75} aria-hidden="true" />Log Out
    </Button>
  );
}
