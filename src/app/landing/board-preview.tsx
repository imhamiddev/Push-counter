"use client";
import { useState } from "react";
import { Trophy } from "lucide-react";
import SegmentedControl from "@/components/arc/segmented-control/segmented-control";
import { Avatar } from "@/components/arc/avatar/avatar";
import { Badge } from "@/components/arc/badge/badge";
import styles from "./landing.module.css";

type Range = "day" | "week" | "all";
const SAMPLE: Record<Range, [string, number][]> = {
  day: [["Maya Chen", 64], ["Leo Fischer", 52], ["Noor Haddad", 47], ["Sam Okafor", 41], ["Ines Duarte", 38]],
  week: [["Leo Fischer", 311], ["Maya Chen", 296], ["Sam Okafor", 254], ["Noor Haddad", 233], ["Ines Duarte", 190]],
  all: [["Maya Chen", 4210], ["Leo Fischer", 3985], ["Noor Haddad", 3120], ["Sam Okafor", 2874], ["Ines Duarte", 2310]],
};

export function BoardPreview() {
  const [range, setRange] = useState<Range>("day");
  return (
    <div className={styles.board} role="group" aria-label="Leaderboard preview with sample data">
      <div className={styles.boardHead}>
        <span className={styles.boardTitle}><Trophy size={16} strokeWidth={1.75} aria-hidden="true" />Leaderboard</span>
        <Badge tone="neutral" size="sm" pill>Sample data</Badge>
      </div>
      <SegmentedControl label="Time range" fullWidth value={range} onValueChange={(v) => setRange(v as Range)}
        options={[{ value: "day", label: "Today" }, { value: "week", label: "This Week" }, { value: "all", label: "All Time" }]} />
      <ol className={styles.rows}>
        {SAMPLE[range].map(([name, total], i) => (
          <li key={name} className={styles.row}>
            <span className={styles.rank}>{i + 1}</span>
            <Avatar name={name} size="sm" />
            <span className={styles.rowName}>{name}</span>
            <span className={styles.rowTotal}>{total.toLocaleString("en-US")}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
