"use client";
import { Flame } from "lucide-react";
import { MotionConfig, motion } from "motion/react";
import { motionTokens as m } from "@/components/arc/motion-tokens";
import { num } from "@/lib/time";
import styles from "./home.module.css";

const R = 34, C = 2 * Math.PI * R;

export default function GoalCard({ done, goal, streak }: { done: number; goal: number; streak: number }) {
  const pct = Math.min(1, done / goal);
  return (
    <MotionConfig reducedMotion="user">
      <section className={`${styles.goal} reveal`} style={{ ["--i" as string]: 1 }} aria-labelledby="goal-title">
        <svg width="88" height="88" viewBox="0 0 88 88" role="img" aria-label={`${done} of ${goal} push-ups today`}>
          <circle cx="44" cy="44" r={R} fill="none" stroke="var(--border)" strokeWidth="8" />
          <motion.circle cx="44" cy="44" r={R} fill="none" stroke="var(--foreground)" strokeWidth="8" strokeLinecap={pct > 0 ? "round" : "butt"}
            transform="rotate(-90 44 44)" strokeDasharray={C} initial={{ strokeDashoffset: C }} animate={{ strokeDashoffset: C * (1 - pct) }}
            transition={{ duration: 0.9, ease: m.ease.enter, delay: 0.15 }} />
        </svg>
        <div className={styles.goalText}>
          <h2 id="goal-title" className={styles.eyebrow}>Daily goal</h2>
          <p className={styles.goalNum}>{num(done)} <span>/ {num(goal)}</span></p>
          <p className={styles.hint}>{done >= goal ? "Goal reached. Everything extra is a bonus." : `${num(goal - done)} more to hit today's goal.`}</p>
        </div>
        <span className={styles.streak} data-on={streak > 0 ? "" : undefined}><Flame size={16} strokeWidth={1.75} aria-hidden="true" />{streak > 0 ? `${num(streak)} day streak` : "Start a streak today"}</span>
      </section>
    </MotionConfig>
  );
}
