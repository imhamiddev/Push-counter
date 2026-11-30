import Link from "next/link";
import { ArrowUp } from "lucide-react";

export function Logo() {
  return (
    <Link href="/" className="logo" aria-label="پوش‌آپ آرنا">
      <span className="logo-mark"><ArrowUp size={18} strokeWidth={3.2} aria-hidden /></span>
      <span>پوش‌آپ آرنا</span>
    </Link>
  );
}
