import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { loadFriends, loadReactions } from "@/lib/friends";
import { loadChallenges } from "@/lib/challenges";
import DashboardView from "./DashboardView";
import type { Session, Skill } from "@/lib/types";

export default async function Dashboard() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const me = user!.id;

  const since = new Date();
  since.setDate(since.getDate() - 400);

  const [{ data: skillRows }, { data: sessionRows }, { friends, requests }, { data: freezeRows }, challenges] = await Promise.all([
    supabase
      .from("skills")
      .select("id, name, weekly_goal_days, color, archived")
      .eq("user_id", me)
      .order("created_at"),
    supabase
      .from("sessions")
      .select("id, skill_id, minutes, note, logged_on")
      .eq("user_id", me)
      .gte("logged_on", since.toISOString().slice(0, 10))
      .order("logged_on", { ascending: false })
      .order("created_at", { ascending: false }),
    loadFriends(supabase, me, 120),
    supabase.from("freezes").select("day").eq("user_id", me),
    loadChallenges(supabase, me),
  ]);

  const allSkills = (skillRows ?? []) as Skill[];
  const sessions = (sessionRows ?? []) as Session[];
  const skills = allSkills.filter((s) => !s.archived);
  const reactions = await loadReactions(supabase, sessions.slice(0, 60).map((s) => s.id));

  if (skills.length === 0) {
    return (
      <div className="sheet sticker mx-auto max-w-md space-y-4 p-8 text-center">
        <h1 className="font-display text-3xl font-bold">Pick what you&apos;re learning</h1>
        <p className="text-pencil">
          Add a skill and a weekly goal. Every session you log fills a square.
        </p>
        <Link href="/skills" className="btn">Add a skill</Link>
      </div>
    );
  }

  return (
    <DashboardView
      skills={skills}
      allSkills={allSkills}
      sessions={sessions}
      friends={friends}
      incomingRequests={requests.filter((r) => r.direction === "incoming").length}
      freezes={(freezeRows ?? []).map((f) => f.day as string)}
      reactions={reactions}
      me={me}
      challenges={challenges}
    />
  );
}
