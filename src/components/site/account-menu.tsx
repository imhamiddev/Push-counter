"use client";
import { useRouter } from "next/navigation";
import { Settings, UserRound } from "lucide-react";
import { UserMenu } from "@/components/arc/user-menu/user-menu";

export function AccountMenu({ name, phone }: { name: string; phone: string }) {
  const router = useRouter();
  return (
    <UserMenu
      user={{ name, email: phone }}
      showName
      showTheme={false}
      items={[
        { label: "My profile", icon: <UserRound size={16} strokeWidth={1.75} />, onSelect: () => router.push("/profile") },
        { label: "Account settings", icon: <Settings size={16} strokeWidth={1.75} />, onSelect: () => router.push("/profile?tab=settings") },
      ]}
      onSignOut={async () => {
        await fetch("/api/auth/logout", { method: "POST" }).catch(() => null);
        router.replace("/");
        router.refresh();
      }}
    />
  );
}
