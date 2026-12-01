import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Play } from "lucide-react";
import { AnimatedCounter } from "@/components/arc/animated-counter/animated-counter";
import { getUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { DAILY_GOAL, streakFrom } from "@/lib/goal";
import { rangeStart } from "@/lib/time";
import GoalCard from "./goal-card";
import Leaderboard from "./leaderboard";
import { TopBar } from "./top-bar";
import styles from "./home.module.css";

export const metadata: Metadata = { title: "Home" };

export default async function Home() {
  const user = await getUser();
  if (!user) redirect("/login");
  const day = rangeStart("day").toISOString(), week = rangeStart("week").toISOString();
  const rows = await sql`
    SELECT
      COALESCE(SUM(count) FILTER (WHERE created_at >= ${day}), 0)::int AS today,
      COALESCE(SUM(count) FILTER (WHERE created_at >= ${week}), 0)::int AS week,
      COALESCE(SUM(count), 0)::int AS total,
      COUNT(*)::int AS sessions
    FROM pushup_sessions WHERE user_id = ${user.id}`;
  const dayRows = await sql`SELECT DISTINCT to_char(created_at AT TIME ZONE 'Asia/Tehran', 'YYYY-MM-DD') AS d FROM pushup_sessions WHERE user_id = ${user.id} AND created_at > now() - interval '400 days'`;
  const todayKey = new Date(Date.now() + 3.5 * 3600_000).toISOString().slice(0, 10);
  const streak = streakFrom(new Set(dayRows.map((x) => x.d as string)), todayKey);
  const s = rows[0] as { today: number; week: number; total: number; sessions: number };

  return (
    <>
      <TopBar name={user.name} phone={user.phone} />
      <main id="main" className={`page ${styles.main}`}>
        <header className={`${styles.greet} reveal`}>
          <p className={styles.eyebrow}>Dashboard</p>
          <h1 className={styles.h1}>Hi, {user.name}</h1>
        </header>

        <div className={styles.grid}>
          <div className={styles.left}>
            <section className={`${styles.today} reveal`} style={{ ["--i" as string]: 1 }} aria-labelledby="today-label">
              <p id="today-label" className={styles.eyebrow}>Clean push-ups today</p>
              <div className={styles.big}><AnimatedCounter value={s.today} /></div>
              <p className={styles.hint}>{s.today === 0 ? "Nothing logged yet today. Prop your phone up and start your first set." : "Nice work. Another set will move you up the board."}</p>
              <Link className={styles.start} href="/push"><Play size={16} strokeWidth={1.75} aria-hidden="true" />Start Counting</Link>
            </section>
            <GoalCard done={s.today} goal={DAILY_GOAL} streak={streak} />
            <dl className={`${styles.tiles} reveal`} style={{ ["--i" as string]: 2 }}>
              <div className={styles.tile}><dt>This week</dt><dd className={styles.tileNum}><AnimatedCounter value={s.week} /></dd></div>
              <div className={styles.tile}><dt>All time</dt><dd className={styles.tileNum}><AnimatedCounter value={s.total} /></dd></div>
              <div className={styles.tile}><dt>Sessions</dt><dd className={styles.tileNum}><AnimatedCounter value={s.sessions} /></dd></div>
            </dl>
          </div>
          <Leaderboard meId={user.id} />
        </div>
      </main>
    </>
  );
}
