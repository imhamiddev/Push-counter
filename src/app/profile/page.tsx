import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Dumbbell } from "lucide-react";
import { Avatar } from "@/components/arc/avatar/avatar";
import { EmptyState } from "@/components/arc/empty-state/empty-state";
import { AccountMenu } from "@/components/site/account-menu";
import { Logo } from "@/components/site/brand";
import { getUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { num, rangeStart } from "@/lib/time";
import ProfileForm from "./profile-form";
import PasswordForm from "./password-form";
import ProfileTabs from "./profile-tabs";
import { LogoutButton } from "./logout-button";
import styles from "./profile.module.css";

export const metadata: Metadata = { title: "Profile" };
const date = (d: Date) => new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Tehran", dateStyle: "medium" }).format(d);
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export default async function ProfilePage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const user = await getUser();
  if (!user) redirect("/login");
  const tab = (await searchParams).tab === "settings" ? "settings" : "details";
  const week = rangeStart("week").toISOString();
  const [stats, recent, me] = await Promise.all([
    sql`SELECT COALESCE(SUM(count),0)::int AS total, COUNT(*)::int AS sessions, COALESCE(MAX(count),0)::int AS best,
          COALESCE(SUM(count) FILTER (WHERE created_at >= ${week}),0)::int AS week
        FROM pushup_sessions WHERE user_id = ${user.id}`,
    sql`SELECT count, duration_sec, created_at FROM pushup_sessions WHERE user_id = ${user.id} ORDER BY created_at DESC LIMIT 5`,
    sql`SELECT created_at FROM users WHERE id = ${user.id}`,
  ]);
  const s = stats[0] as { total: number; sessions: number; best: number; week: number };
  const tiles: [string, number][] = [["All time", s.total], ["This week", s.week], ["Best set", s.best], ["Sessions", s.sessions]];

  const details = (
    <>
      <section className={styles.card} aria-labelledby="stats-title">
        <h2 id="stats-title" className={styles.cardTitle}>Activity</h2>
        <dl className={styles.stats}>{tiles.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{num(v)}</dd></div>)}</dl>
      </section>
      <section className={styles.card} aria-labelledby="recent-title">
        <h2 id="recent-title" className={styles.cardTitle}>Recent sessions</h2>
        {recent.length === 0 ? (
          <EmptyState icon={<Dumbbell size={20} strokeWidth={1.75} />} title="No sessions yet" description="Your last five sets will show up here." />
        ) : (
          <ol className={styles.list}>
            {recent.map((r, i) => (
              <li key={i} className={styles.item}>
                <span className={styles.itemMain}>{num(r.count as number)} push-ups</span>
                <span className={styles.itemMeta}>{clock(r.duration_sec as number)} · {date(new Date(r.created_at as string))}</span>
              </li>
            ))}
          </ol>
        )}
      </section>
    </>
  );
  const settings = (
    <>
      <ProfileForm name={user.name} phone={user.phone} />
      <PasswordForm />
      <section className={styles.card} aria-labelledby="session-title">
        <h2 id="session-title" className={styles.cardTitle}>Session</h2>
        <p className={styles.note}>Log out of Pushup Arena on this device.</p>
        <LogoutButton />
      </section>
    </>
  );

  return (
    <>
      <header className={`page ${styles.bar}`}>
        <Logo href="/home" />
        <AccountMenu name={user.name} phone={user.phone} />
      </header>
      <main id="main" className="page">
        <div className={styles.col}>
          <Link className={`link ${styles.back}`} href="/home"><ArrowLeft size={16} strokeWidth={1.75} aria-hidden="true" />Dashboard</Link>
          <header className={styles.hero}>
            <Avatar name={user.name} size="xl" />
            <div className={styles.heroText}>
              <h1 className={styles.h1}>{user.name}</h1>
              <p className={styles.note}>{user.phone} · Member since {date(new Date(me[0].created_at as string))}</p>
            </div>
          </header>
          <ProfileTabs key={tab} initial={tab} details={details} settings={settings} />
        </div>
      </main>
    </>
  );
}
