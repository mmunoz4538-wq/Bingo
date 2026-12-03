import { createClient } from "@/lib/supabase/server";
import { loadFriends } from "@/lib/friends";
import RecapView from "./RecapView";
import type { Session, Skill } from "@/lib/types";

export default async function RecapPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const me = user!.id;

  const since = new Date();
  since.setDate(since.getDate() - 30);

  const [{ data: skillRows }, { data: sessionRows }, { friends }] = await Promise.all([
    supabase.from("skills").select("id, name, weekly_goal_days, color, archived").eq("user_id", me).order("created_at"),
    supabase
      .from("sessions")
      .select("id, skill_id, minutes, note, logged_on")
      .eq("user_id", me)
      .gte("logged_on", since.toISOString().slice(0, 10))
      .order("logged_on", { ascending: false }),
    loadFriends(supabase, me, 30),
  ]);

  return (
    <RecapView
      skills={(skillRows ?? []) as Skill[]}
      sessions={(sessionRows ?? []) as Session[]}
      friends={friends}
    />
  );
}
