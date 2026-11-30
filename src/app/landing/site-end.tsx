"use client";
import { useRouter } from "next/navigation";
import { SiteFooter } from "@/components/arc/blocks/site-footer/site-footer";
import { BrandMark } from "@/components/site/brand";

export function SiteEnd() {
  const router = useRouter();
  return (
    <SiteFooter
      variant="columns"
      brand={{ name: "Pushup Arena", href: "/", mark: <BrandMark /> }}
      tagline="Camera-counted push-ups with live form checks, built on Arc."
      columns={[
        { title: "Product", links: [{ label: "Features", href: "#features" }, { label: "How It Works", href: "#how" }, { label: "Leaderboards", href: "#boards" }, { label: "FAQ", href: "#faq" }] },
        { title: "Account", links: [{ label: "Sign Up", href: "/signup" }, { label: "Log In", href: "/login" }] },
        { title: "Built With", links: [{ label: "Arc UI", href: "https://uiarc.dev", external: true }] },
      ]}
      legal={[]}
      socials={[]}
      newsletter={null}
      status={null}
      year={2026}
      onNavigate={(l) => { if (l.href?.startsWith("/")) router.push(l.href); }}
    />
  );
}
