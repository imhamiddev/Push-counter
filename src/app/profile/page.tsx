import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/site/brand";
import { getUser } from "@/lib/auth";
import ProfileForm from "./profile-form";
import { LogoutButton } from "./logout-button";
import styles from "./profile.module.css";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage() {
  const user = await getUser();
  if (!user) redirect("/login");
  return (
    <>
      <header className={`page ${styles.bar}`}>
        <Logo href="/home" />
        <Link className={`link ${styles.back}`} href="/home"><ArrowLeft size={16} strokeWidth={1.75} aria-hidden="true" />Back to dashboard</Link>
      </header>
      <main id="main" className="page">
        <div className={styles.col}>
          <h1 className={styles.h1}>Profile</h1>
          <ProfileForm name={user.name} phone={user.phone} />
          <section className={`${styles.card} ${styles.session}`} aria-labelledby="session-title">
            <h2 id="session-title" className={styles.cardTitle}>Session</h2>
            <p className={styles.note}>Log out of Pushup Arena on this device.</p>
            <LogoutButton />
          </section>
        </div>
      </main>
    </>
  );
}
