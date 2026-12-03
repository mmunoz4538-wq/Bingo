import type { SupabaseClient } from "@supabase/supabase-js";
import type { FriendData, FriendRequest, Profile, Reaction, Session, Skill } from "./types";

type Row = {
  id: string;
  status: "pending" | "accepted";
  requester: string;
  addressee: string;
  requester_profile: Profile | null;
  addressee_profile: Profile | null;
};

/** Accepted friends (with their skills and recent sessions) plus pending requests. */
export async function loadFriends(
  supabase: SupabaseClient,
  me: string,
  days = 400,
): Promise<{ friends: FriendData[]; requests: FriendRequest[] }> {
  const { data } = await supabase
    .from("friendships")
    .select(
      "id, status, requester, addressee, requester_profile:profiles!friendships_requester_fkey(id, username, display_name), addressee_profile:profiles!friendships_addressee_fkey(id, username, display_name)",
    )
    .or(`requester.eq.${me},addressee.eq.${me}`);

  const rows = (data ?? []) as unknown as Row[];
  const requests: FriendRequest[] = [];
  const friendProfiles: Profile[] = [];

  for (const r of rows) {
    const theirs = r.requester === me ? r.addressee_profile : r.requester_profile;
    if (!theirs) continue;
    if (r.status === "accepted") friendProfiles.push(theirs);
    else requests.push({ id: r.id, profile: theirs, direction: r.addressee === me ? "incoming" : "outgoing" });
  }

  if (friendProfiles.length === 0) return { friends: [], requests };

  const ids = friendProfiles.map((p) => p.id);
  const since = new Date();
  since.setDate(since.getDate() - days);

  const [{ data: skillRows }, { data: sessionRows }, { data: freezeRows }] = await Promise.all([
    supabase
      .from("skills")
      .select("id, user_id, name, weekly_goal_days, color, archived")
      .in("user_id", ids)
      .eq("archived", false)
      .order("created_at"),
    supabase
      .from("sessions")
      .select("id, user_id, skill_id, minutes, note, logged_on")
      .in("user_id", ids)
      .gte("logged_on", since.toISOString().slice(0, 10))
      .order("logged_on", { ascending: false })
      .order("created_at", { ascending: false }),
    supabase.from("freezes").select("user_id, day").in("user_id", ids),
  ]);

  const skills = (skillRows ?? []) as Skill[];
  const sessions = (sessionRows ?? []) as Session[];

  const friends = friendProfiles
    .map((profile) => ({
      profile,
      skills: skills.filter((s) => s.user_id === profile.id),
      sessions: sessions.filter((s) => s.user_id === profile.id),
      freezes: (freezeRows ?? []).filter((f) => f.user_id === profile.id).map((f) => f.day as string),
    }))
    .sort((a, b) => a.profile.username.localeCompare(b.profile.username));

  return { friends, requests };
}

/** Friendship state between me and someone else. */
export async function friendshipWith(supabase: SupabaseClient, me: string, them: string) {
  const { data } = await supabase
    .from("friendships")
    .select("id, status, requester, addressee")
    .or(`and(requester.eq.${me},addressee.eq.${them}),and(requester.eq.${them},addressee.eq.${me})`)
    .maybeSingle();
  if (!data) return { state: "none" as const };
  if (data.status === "accepted") return { state: "friends" as const, id: data.id as string };
  return {
    state: data.requester === me ? ("sent" as const) : ("received" as const),
    id: data.id as string,
  };
}

/** Reactions on the given sessions, with the reactor's username. */
export async function loadReactions(supabase: SupabaseClient, sessionIds: string[]): Promise<Reaction[]> {
  if (sessionIds.length === 0) return [];
  const { data } = await supabase
    .from("reactions")
    .select("id, session_id, user_id, kind, profiles!reactions_user_id_fkey(username)")
    .in("session_id", sessionIds.slice(0, 200));
  return ((data ?? []) as unknown as (Reaction & { profiles: { username: string } | null })[]).map((r) => ({
    id: r.id,
    session_id: r.session_id,
    user_id: r.user_id,
    kind: r.kind,
    username: r.profiles?.username,
  }));
}
