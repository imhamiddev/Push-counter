"use client";
import { useState, type ReactNode } from "react";
import SegmentedControl from "@/components/arc/segmented-control/segmented-control";

export default function ProfileTabs({ initial, details, settings }: { initial: "details" | "settings"; details: ReactNode; settings: ReactNode }) {
  const [tab, setTab] = useState<string>(initial);
  function change(v: string) {
    setTab(v);
    const url = new URL(window.location.href);
    if (v === "settings") url.searchParams.set("tab", "settings"); else url.searchParams.delete("tab");
    window.history.replaceState(null, "", url);
  }
  return (
    <>
      <SegmentedControl label="Profile sections" value={tab} onValueChange={change} options={[{ value: "details", label: "Details" }, { value: "settings", label: "Settings" }]} />
      {tab === "settings" ? settings : details}
    </>
  );
}
