import { redirect } from "next/navigation";
import { HeroSection } from "@/components/arc/blocks/hero-section/hero-section";
import { getUser } from "@/lib/auth";

export default async function Landing() {
  if (await getUser()) redirect("/home");
  return (
    <HeroSection
      variant="minimal"
      title="هر روز، یک پوش‌آپ بیشتر"
      description="دوربین را روشن کن تا تکرارها خودکار شمرده شوند و در جدول رتبه‌بندی با بقیه رقابت کن."
      primaryAction={{ label: "ثبت‌نام", href: "/signup" }}
      secondaryAction={{ label: "ورود", href: "/login" }}
    />
  );
}
