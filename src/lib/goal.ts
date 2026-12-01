export const DAILY_GOAL = 30;
// Consecutive Tehran days with at least one session, ending today. A streak stays alive until the end of tomorrow.
export function streakFrom(days: Set<string>, today: string): number {
  const step = (d: string, by: number) => new Date(Date.parse(d + "T00:00:00Z") + by * 86400000).toISOString().slice(0, 10);
  let d = days.has(today) ? today : step(today, -1), n = 0;
  while (days.has(d)) { n++; d = step(d, -1); }
  return n;
}
