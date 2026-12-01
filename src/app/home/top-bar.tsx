import { AccountMenu } from "@/components/site/account-menu";
import { Logo } from "@/components/site/brand";
import styles from "./home.module.css";

export function TopBar({ name, phone }: { name: string; phone: string }) {
  return (
    <header className={`page ${styles.bar}`}>
      <Logo href="/home" />
      <AccountMenu name={name} phone={phone} />
    </header>
  );
}
