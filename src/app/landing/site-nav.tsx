"use client";
import { useRouter } from "next/navigation";
import { SiteHeader, type SiteHeaderItem } from "@/components/arc/blocks/site-header/site-header";
import { BrandMark } from "@/components/site/brand";

const ITEMS: SiteHeaderItem[] = [
  { value: "features", label: "Features", href: "#features" },
  { value: "how", label: "How It Works", href: "#how" },
  { value: "boards", label: "Leaderboards", href: "#boards" },
  { value: "faq", label: "FAQ", href: "#faq" },
];

export function SiteNav() {
  const router = useRouter();
  return (
    <SiteHeader
      variant="simple"
      label="Main"
      brand={{ name: "Pushup Arena", href: "/", mark: <BrandMark /> }}
      items={ITEMS}
      secondaryAction={{ label: "Log In", href: "/login" }}
      primaryAction={{ label: "Start Free", href: "/signup" }}
      onNavigate={(d) => { if (d.href?.startsWith("/")) router.push(d.href); }}
    />
  );
}
