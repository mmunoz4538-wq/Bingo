import type { SupabaseClient } from "@supabase/supabase-js";
import type { Challenge } from "./types";

type MemberRow = {
  challenge_id: string;
  user_id: string;
  status: "invited" | "joined";
  profiles: { username: string } | null;
};

/** Every challenge I'm in or invited to, with each member's learning days in range. */
export async function loadChallenges(supabase: SupabaseClient, me: string): Promise<Challenge[]> {
  const { data: mine } = await supabase.from("challenge_members").select("challenge_id").eq("user_id", me);
  const ids = (mine ?? []).map((m) => m.challenge_id as string);
  if (ids.length === 0) return [];

  const [{ data: chRows }, { data: memberRows }] = await Promise.all([
    supabase
      .from("challenges")
      .select("id, owner, name, target_days, starts_on, ends_on")
      .in("id", ids)
      .order("starts_on", { ascending: false }),
    supabase
      .from("challenge_members")
      .select("challenge_id, user_id, status, profiles!challenge_members_user_id_fkey(username)")
      .in("challenge_id", ids),
  ]);

  const challenges = chRows ?? [];
  const members = (memberRows ?? []) as unknown as MemberRow[];
  if (challenges.length === 0) return [];

  const from = challenges.map((c) => c.starts_on as string).sort()[0];
  const to = challenges.map((c) => c.ends_on as string).sort().at(-1)!;
  const joinedIds = [...new Set(members.filter((m) => m.status === "joined").map((m) => m.user_id))];

  const { data: sessionRows } = await supabase
    .from("sessions")
    .select("user_id, logged_on")
    .in("user_id", joinedIds)
    .gte("logged_on", from)
    .lte("logged_on", to);

  const daysByUser: Record<string, Set<string>> = {};
  for (const s of sessionRows ?? []) {
    (daysByUser[s.user_id as string] ??= new Set()).add(s.logged_on as string);
  }

  return challenges.map((c) => ({
    id: c.id,
    owner: c.owner,
    name: c.name,
    target_days: c.target_days,
    starts_on: c.starts_on,
    ends_on: c.ends_on,
    members: members
      .filter((m) => m.challenge_id === c.id)
      .map((m) => ({
        user_id: m.user_id,
        username: m.profiles?.username ?? "someone",
        status: m.status,
        days: [...(daysByUser[m.user_id] ?? [])].filter((d) => d >= c.starts_on && d <= c.ends_on).sort(),
      })),
  }));
}
