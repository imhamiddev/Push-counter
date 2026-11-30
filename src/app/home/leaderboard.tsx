"use client";
import { useEffect, useState } from "react";
import { Trophy } from "lucide-react";
import SegmentedControl from "@/components/arc/segmented-control/segmented-control";
import { Avatar } from "@/components/arc/avatar/avatar";
import { Badge } from "@/components/arc/badge/badge";
import { EmptyState } from "@/components/arc/empty-state/empty-state";
import { Skeleton } from "@/components/arc/skeleton/skeleton";
import { num } from "@/lib/time";
import styles from "./home.module.css";

type Row = { id: number; first_name: string; last_name: string; total: number };
const RANGES = [{ value: "day", label: "Today" }, { value: "week", label: "This Week" }, { value: "all", label: "All Time" }];

export default function Leaderboard({ meId }: { meId: number }) {
  const [range, setRange] = useState("day");
  const [rows, setRows] = useState<Row[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let live = true;
    setRows(null); setFailed(false);
    fetch(`/api/leaderboard?range=${range}`)
      .then((r) => { if (!r.ok) throw new Error(); return r.json(); })
      .then((d) => live && setRows(d.rows ?? []))
      .catch(() => live && (setFailed(true), setRows([])));
    return () => { live = false; };
  }, [range]);

  return (
    <section className={styles.board} aria-labelledby="board-title">
      <header className={styles.boardHead}>
        <h2 id="board-title" className={styles.boardTitle}><Trophy size={16} strokeWidth={1.75} aria-hidden="true" />Leaderboard</h2>
      </header>
      <SegmentedControl label="Time range" fullWidth value={range} onValueChange={setRange} options={RANGES} />
      {rows === null ? (
        <Skeleton label="Loading leaderboard" lines={4} avatar />
      ) : failed ? (
        <EmptyState title="Could not load the board" description="Check your connection, then switch tabs to try again." />
      ) : rows.length === 0 ? (
        <EmptyState title="No reps yet" description="Nobody has logged a set in this range. Be the first on the board." />
      ) : (
        <ol className={styles.rows}>
          {rows.map((r, i) => {
            const me = r.id === meId, name = `${r.first_name} ${r.last_name}`;
            return (
              <li key={r.id} className={styles.row} data-me={me ? "" : undefined}>
                <span className={styles.rank}>{i + 1}</span>
                <Avatar name={name} size="sm" />
                <span className={styles.rowName}>{name}{me && <Badge tone="neutral" size="sm" pill>You</Badge>}</span>
                <span className={styles.rowTotal}>{num(r.total)}</span>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
