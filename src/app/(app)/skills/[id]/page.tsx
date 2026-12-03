import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { loadReactions } from "@/lib/friends";
import SkillView from "./SkillView";
import type { Session, Skill } from "@/lib/types";

export default async function SkillPage({ params }: PageProps<"/skills/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const me = user!.id;

  const { data: skill } = await supabase
    .from("skills")
    .select("id, name, weekly_goal_days, color, archived")
    .eq("id", id)
    .eq("user_id", me)
    .maybeSingle();
  if (!skill) notFound();

  const since = new Date();
  since.setDate(since.getDate() - 730);

  const { data: sessionRows } = await supabase
    .from("sessions")
    .select("id, skill_id, minutes, note, logged_on")
    .eq("user_id", me)
    .eq("skill_id", id)
    .gte("logged_on", since.toISOString().slice(0, 10))
    .order("logged_on", { ascending: false })
    .order("created_at", { ascending: false });

  const sessions = (sessionRows ?? []) as Session[];
  const reactions = await loadReactions(supabase, sessions.slice(0, 60).map((s) => s.id));

  return <SkillView skill={skill as Skill} sessions={sessions} reactions={reactions} me={me} />;
}
