import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import ContributionGrid from "@/components/ContributionGrid";
import LogSessionForm from "./LogSessionForm";
import WeekProgress from "./WeekProgress";
import { deleteSession } from "../actions";
import type { Session, Skill } from "@/lib/types";

function sumByDay(sessions: Session[]) {
  const out: Record<string, number> = {};
  for (const s of sessions) out[s.logged_on] = (out[s.logged_on] ?? 0) + s.minutes;
  return out;
}

export default async function Dashboard() {
  const supabase = await createClient();

  const since = new Date();
  since.setDate(since.getDate() - 380);

  const [{ data: skillRows }, { data: sessionRows }] = await Promise.all([
    supabase
      .from("skills")
      .select("id, name, weekly_goal_days, color, archived")
      .eq("archived", false)
      .order("created_at"),
    supabase
      .from("sessions")
      .select("id, skill_id, minutes, note, logged_on")
      .gte("logged_on", since.toISOString().slice(0, 10))
      .order("logged_on", { ascending: false })
      .order("created_at", { ascending: false }),
  ]);

  const skills = (skillRows ?? []) as Skill[];
  const sessions = (sessionRows ?? []) as Session[];

  if (skills.length === 0) {
    return (
      <div className="card mx-auto max-w-md space-y-3 text-center">
        <h1 className="text-xl font-bold">Add your first skill</h1>
        <p className="text-sm text-muted">Pick something you&apos;re learning to start filling your grid.</p>
        <Link href="/skills" className="btn">Choose skills</Link>
      </div>
    );
  }

  const skillById = Object.fromEntries(skills.map((s) => [s.id, s]));
  const totalHours = Math.round(sessions.reduce((a, s) => a + s.minutes, 0) / 6) / 10;

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <section className="card space-y-3 overflow-x-auto">
          <div className="flex items-baseline justify-between">
            <h2 className="font-semibold">All learning</h2>
            <span className="text-sm text-muted">{totalHours} h this year</span>
          </div>
          <ContributionGrid data={sumByDay(sessions)} color="green" />
        </section>

        <section className="card space-y-3">
          <h2 className="font-semibold">Log a session</h2>
          <LogSessionForm skills={skills} />
        </section>
      </div>

      <section className="card space-y-3">
        <h2 className="font-semibold">This week</h2>
        <WeekProgress skills={skills} sessions={sessions} />
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        {skills.map((skill) => {
          const mine = sessions.filter((s) => s.skill_id === skill.id);
          return (
            <div key={skill.id} className="card space-y-3 overflow-x-auto">
              <h3 className="font-semibold">{skill.name}</h3>
              <ContributionGrid data={sumByDay(mine)} color={skill.color} />
            </div>
          );
        })}
      </section>

      <section className="card space-y-3">
        <h2 className="font-semibold">Recent sessions</h2>
        {sessions.length === 0 ? (
          <p className="text-sm text-muted">Nothing yet — log your first session above.</p>
        ) : (
          <ul className="divide-y divide-border">
            {sessions.slice(0, 15).map((s) => (
              <li key={s.id} className="flex items-start gap-3 py-2 text-sm">
                <span className="w-24 shrink-0 text-muted">{s.logged_on}</span>
                <span className="w-32 shrink-0 font-medium">{skillById[s.skill_id]?.name ?? "Archived skill"}</span>
                <span className="w-16 shrink-0">{s.minutes} min</span>
                <span className="flex-1 text-muted">{s.note}</span>
                <form action={deleteSession}>
                  <input type="hidden" name="id" value={s.id} />
                  <button className="text-xs text-muted hover:text-red-600" aria-label="Delete session">✕</button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
