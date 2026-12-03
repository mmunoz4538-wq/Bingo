import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { archiveSkill } from "../actions";
import AddSkillForm from "./AddSkillForm";
import type { Skill } from "@/lib/types";

const DOT: Record<string, string> = {
  green: "#40c463",
  blue: "#4dabf7",
  purple: "#9775fa",
  orange: "#ffa94d",
  pink: "#f783ac",
};

export default async function SkillsPage({ searchParams }: PageProps<"/skills">) {
  const { welcome } = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase
    .from("skills")
    .select("id, name, weekly_goal_days, color, archived")
    .eq("archived", false)
    .order("created_at");
  const skills = (data ?? []) as Skill[];

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">
          {welcome ? "Welcome! What are you learning?" : "Your skills"}
        </h1>
        <p className="text-sm text-muted">
          Pick 1–3 things to focus on and how many days a week you want to show up for each.
        </p>
      </div>

      <div className="card">
        <AddSkillForm />
      </div>

      {skills.length > 0 && (
        <ul className="space-y-2">
          {skills.map((s) => (
            <li key={s.id} className="card flex items-center gap-3 py-3">
              <span className="h-3 w-3 rounded-full" style={{ background: DOT[s.color] ?? DOT.green }} />
              <span className="font-medium">{s.name}</span>
              <span className="text-sm text-muted">{s.weekly_goal_days} days / week</span>
              <form action={archiveSkill} className="ml-auto">
                <input type="hidden" name="id" value={s.id} />
                <button className="btn-ghost text-xs">Archive</button>
              </form>
            </li>
          ))}
        </ul>
      )}

      {skills.length > 0 && (
        <div className="text-right">
          <Link href="/dashboard" className="btn">Go to dashboard →</Link>
        </div>
      )}
    </div>
  );
}
