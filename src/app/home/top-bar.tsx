import Link from "next/link";
import { Avatar } from "@/components/arc/avatar/avatar";
import { Logo } from "@/components/site/brand";
import styles from "./home.module.css";

export function TopBar({ name }: { name: string }) {
  return (
    <header className={`page ${styles.bar}`}>
      <Logo href="/home" />
      <Link href="/profile" className={styles.who} aria-label={`Profile of ${name}`}>
        <Avatar name={name} size="sm" />
        <span className={styles.whoName}>{name}</span>
      </Link>
    </header>
  );
}
