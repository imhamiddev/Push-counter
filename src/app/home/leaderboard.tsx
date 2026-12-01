"use client";
import { useEffect, useState } from "react";
import { ChevronDown, ChevronUp, Minus, Trophy } from "lucide-react";
import { MotionConfig, motion } from "motion/react";
import SegmentedControl from "@/components/arc/segmented-control/segmented-control";
import { Avatar } from "@/components/arc/avatar/avatar";
import { Badge } from "@/components/arc/badge/badge";
import { EmptyState } from "@/components/arc/empty-state/empty-state";
import { motionTokens as m } from "@/components/arc/motion-tokens";
import { Skeleton } from "@/components/arc/skeleton/skeleton";
import { num } from "@/lib/time";
import styles from "./home.module.css";

type Row = { id: number; name: string; total: number; pos: number; delta: number | "new" | null };
const RANGES = [{ value: "day", label: "Today" }, { value: "week", label: "This Week" }, { value: "all", label: "All Time" }];
const REFRESH_MS = 20_000;

function Delta({ d }: { d: Row["delta"] }) {
  if (d === null) return null;
  if (d === "new") return <span className={styles.delta}>New</span>;
  if (d === 0) return <span className={styles.delta} aria-label="No change since yesterday"><Minus size={12} strokeWidth={2} aria-hidden="true" /></span>;
  const up = d > 0, n = Math.abs(d);
  return <span className={styles.delta} data-dir={up ? "up" : "down"} aria-label={`${up ? "Up" : "Down"} ${n} ${n === 1 ? "place" : "places"} since yesterday`}>
    {up ? <ChevronUp size={12} strokeWidth={2} aria-hidden="true" /> : <ChevronDown size={12} strokeWidth={2} aria-hidden="true" />}{n}
  </span>;
}

function Item({ r, meId, pinned }: { r: Row; meId: number; pinned?: boolean }) {
  const me = r.id === meId;
  return (
    <>
      <span className={styles.rank}>{num(r.pos)}</span>
      <Avatar name={r.name} size="sm" />
      <span className={styles.rowName}>{r.name}{me && !pinned && <Badge tone="neutral" size="sm" pill>You</Badge>}</span>
      <Delta d={r.delta} />
      <span className={styles.rowTotal}>{num(r.total)}</span>
    </>
  );
}

export default function Leaderboard({ meId }: { meId: number }) {
  const [range, setRange] = useState("day");
  const [rows, setRows] = useState<Row[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const ctl = new AbortController();
    setRows(null); setFailed(false);
    const load = (first: boolean) =>
      fetch(`/api/leaderboard?range=${range}`, { signal: ctl.signal, cache: "no-store" })
        .then((r) => { if (!r.ok) throw new Error(); return r.json(); })
        .then((d) => { setRows(d.rows ?? []); setFailed(false); })
        .catch(() => { if (first && !ctl.signal.aborted) { setFailed(true); setRows([]); } }); // a failed refresh keeps the last good board
    load(true);
    const tick = () => { if (document.visibilityState === "visible") load(false); };
    const id = setInterval(tick, REFRESH_MS);
    document.addEventListener("visibilitychange", tick);
    return () => { ctl.abort(); clearInterval(id); document.removeEventListener("visibilitychange", tick); };
  }, [range]);

  const top = rows?.filter((r) => r.pos <= 50) ?? [];
  const mine = rows?.find((r) => r.id === meId && r.pos > 50);

  return (
    <MotionConfig reducedMotion="user">
      <section className={`${styles.board} reveal`} style={{ ["--i" as string]: 2 }} aria-labelledby="board-title">
        <header className={styles.boardHead}>
          <h2 id="board-title" className={styles.boardTitle}><Trophy size={16} strokeWidth={1.75} aria-hidden="true" />Leaderboard</h2>
          <span className={styles.live}><span className={styles.dot} aria-hidden="true" />Live</span>
        </header>
        <SegmentedControl label="Time range" fullWidth value={range} onValueChange={setRange} options={RANGES} />
        {rows === null ? (
          <Skeleton label="Loading leaderboard" lines={4} avatar />
        ) : failed ? (
          <EmptyState title="Could not load the board" description="Check your connection, then switch tabs to try again." />
        ) : rows.length === 0 ? (
          <EmptyState title="No reps yet" description="Nobody has logged a set in this range. Be the first on the board." />
        ) : (
          <>
            <ol className={styles.rows}>
              {top.map((r) => (
                <motion.li key={r.id} layout="position" transition={m.spring.smooth} className={styles.row} data-me={r.id === meId ? "" : undefined}>
                  <Item r={r} meId={meId} />
                </motion.li>
              ))}
            </ol>
            {mine && (
              <div className={styles.pinned} aria-label="Your position">
                <Item r={mine} meId={meId} pinned />
              </div>
            )}
          </>
        )}
      </section>
    </MotionConfig>
  );
}
