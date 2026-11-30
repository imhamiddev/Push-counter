"use client";
import { useEffect, useState } from "react";
import { Chart } from "react-iconly";
import SegmentedControl from "@/components/arc/segmented-control/segmented-control";

type Row = { id: number; first_name: string; last_name: string; total: number };
const fa = (n: number) => n.toLocaleString("fa-IR");

export default function Leaderboard({ meId }: { meId: number }) {
  const [range, setRange] = useState("day");
  const [rows, setRows] = useState<Row[] | null>(null);
  useEffect(() => {
    let live = true;
    fetch(`/api/leaderboard?range=${range}`).then((r) => r.json()).then((d) => live && setRows(d.rows ?? []));
    return () => { live = false; };
  }, [range]);

  return (
    <section>
      <h2 className="title"><Chart set="light" size={22} primaryColor="currentColor" /> جدول رتبه‌بندی</h2>
      <SegmentedControl label="بازه زمانی" fullWidth value={range} onValueChange={setRange}
        options={[{ value: "day", label: "امروز" }, { value: "week", label: "این هفته" }, { value: "all", label: "کل زمان" }]} />
      {rows === null ? <p className="muted">در حال بارگذاری</p> : rows.length === 0 ? (
        <p className="muted">هنوز کسی در این بازه ثبت نکرده است. اولین نفر باش.</p>
      ) : (
        <ol className="board">
          {rows.map((r, i) => (
            <li key={r.id} data-me={r.id === meId ? "" : undefined}>
              <span className="rank">{fa(i + 1)}</span>
              <span className="name">{r.first_name} {r.last_name}</span>
              <span>{fa(r.total)}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
