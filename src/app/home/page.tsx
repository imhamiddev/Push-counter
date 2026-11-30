import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { fa, rangeStart } from "@/lib/time";
import { Logo } from "../logo";
import Leaderboard from "./leaderboard";
import { LogoutButton, StartButton } from "./actions";

export default async function Home() {
  const user = await getUser();
  if (!user) redirect("/login");
  const rows = await sql`SELECT COALESCE(SUM(count),0)::int AS total FROM pushup_sessions WHERE user_id = ${user.id} AND created_at >= ${rangeStart("day").toISOString()}`;
  return (
    <main className="page">
      <div className="bar"><Logo /><LogoutButton /></div>
      <section className="today on-mat">
        <h1>سلام {user.first_name}</h1>
        <p className="muted">پوش‌آپ‌های درست امروز</p>
        <p className="stat">{fa(rows[0].total as number)}</p>
        <StartButton />
      </section>
      <Leaderboard meId={user.id} />
    </main>
  );
}
