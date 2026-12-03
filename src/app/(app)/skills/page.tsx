import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import AddSkillForm from "./AddSkillForm";
import SkillRow from "./SkillRow";
import type { Skill } from "@/lib/types";

export default async function SkillsPage({ searchParams }: PageProps<"/skills">) {
  const { welcome } = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const me = user!.id;

  const [{ data }, { data: sessionRows }] = await Promise.all([
    supabase
      .from("skills")
      .select("id, name, weekly_goal_days, color, archived")
      .eq("user_id", me)
      .eq("archived", false)
      .order("created_at"),
    supabase.from("sessions").select("skill_id, minutes").eq("user_id", me),
  ]);
  const skills = (data ?? []) as Skill[];

  const totals: Record<string, { minutes: number; count: number }> = {};
  for (const s of sessionRows ?? []) {
    const t = (totals[s.skill_id] ??= { minutes: 0, count: 0 });
    t.minutes += s.minutes;
    t.count += 1;
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div className="space-y-2">
        <h1 className="font-display text-4xl font-bold tracking-tight">
          {welcome ? "Welcome. What are you learning?" : "What you're learning"}
        </h1>
        <p className="max-w-xl text-pencil">
          Pick one to three things and decide how many days a week you&apos;ll show up.
          Hit that many days and you call Bingo for the week.
        </p>
      </div>

      <div className="sheet p-6">
        <AddSkillForm atLimit={skills.length >= 5} />
      </div>

      {skills.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-display text-lg font-semibold">Your skills</h2>
          <ul className="sheet divide-y divide-rule">
            {skills.map((s) => (
              <SkillRow key={s.id} skill={s} minutes={totals[s.id]?.minutes ?? 0} count={totals[s.id]?.count ?? 0} />
            ))}
          </ul>
        </section>
      )}

      {skills.length > 0 && welcome && (
        <div className="flex justify-end">
          <Link href="/dashboard" className="btn">Log your first session</Link>
        </div>
      )}
    </div>
  );
}
