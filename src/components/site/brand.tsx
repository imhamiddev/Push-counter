import Link from "next/link";
import { ArrowUp } from "lucide-react";
import styles from "./brand.module.css";

export function BrandMark({ size = 28 }: { size?: number }) {
  return (
    <span className={styles.mark} style={{ width: size, height: size }} aria-hidden="true">
      <ArrowUp size={Math.round(size * 0.57)} strokeWidth={2} />
    </span>
  );
}

export function Logo({ href = "/", inverse = false }: { href?: string; inverse?: boolean }) {
  return (
    <Link href={href} className={[styles.logo, inverse ? styles.inverse : ""].join(" ")} aria-label="Pushup Arena home">
      <BrandMark />
      <span>Pushup Arena</span>
    </Link>
  );
}
