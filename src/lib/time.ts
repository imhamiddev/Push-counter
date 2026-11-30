const OFFSET = 3.5 * 3600_000; // Tehran, fixed UTC+3:30
export type Range = "day" | "week" | "all";
// Day starts at Tehran midnight, week starts on Saturday.
export function rangeStart(r: Range): Date {
  if (r === "all") return new Date(0);
  const t = new Date(Date.now() + OFFSET);
  t.setUTCHours(0, 0, 0, 0);
  if (r === "week") t.setUTCDate(t.getUTCDate() - ((t.getUTCDay() + 1) % 7));
  return new Date(t.getTime() - OFFSET);
}
export const fa = (n: number) => n.toLocaleString("fa-IR");
export const jalaliDate = (d: Date) =>
  new Intl.DateTimeFormat("fa-IR-u-ca-persian", { timeZone: "Asia/Tehran", dateStyle: "long" }).format(d);
