import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import DashboardView from "./DashboardView";
import type { Session, Skill } from "@/lib/types";

export default async function Dashboard() {
  const supabase = await createClient();

  const since = new Date();
  since.setDate(since.getDate() - 400);

  const [{ data: skillRows }, { data: sessionRows }] = await Promise.all([
    supabase
      .from("skills")
      .select("id, name, weekly_goal_days, color, archived")
      .order("created_at"),
    supabase
      .from("sessions")
      .select("id, skill_id, minutes, note, logged_on")
      .gte("logged_on", since.toISOString().slice(0, 10))
      .order("logged_on", { ascending: false })
      .order("created_at", { ascending: false }),
  ]);

  const allSkills = (skillRows ?? []) as Skill[];
  const sessions = (sessionRows ?? []) as Session[];
  const skills = allSkills.filter((s) => !s.archived);

  if (skills.length === 0) {
    return (
      <div className="sheet mx-auto max-w-md space-y-4 p-8 text-center">
        <h1 className="font-display text-2xl font-bold">Pick what you&apos;re learning</h1>
        <p className="text-pencil">
          Add a skill and a weekly goal. Every session you log fills a square.
        </p>
        <Link href="/skills" className="btn">Add a skill</Link>
      </div>
    );
  }

  return <DashboardView skills={skills} allSkills={allSkills} sessions={sessions} />;
}
