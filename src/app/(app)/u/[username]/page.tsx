import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { friendshipWith } from "@/lib/friends";
import BingoBall from "@/components/BingoBall";
import ProfileView from "./ProfileView";
import { acceptFriendRequest, addFriendById, removeFriendship } from "../../friends/actions";
import type { Session, Skill } from "@/lib/types";

export default async function ProfilePage({ params }: PageProps<"/u/[username]">) {
  const { username: raw } = await params;
  // Accept /u/tony, /u/@tony and /u/%40tony.
  const username = decodeURIComponent(raw).replace(/^@/, "").toLowerCase();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const me = user!.id;

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, username, display_name, created_at")
    .eq("username", username)
    .maybeSingle();
  if (!profile) notFound();

  const isMe = profile.id === me;
  const relation = isMe ? { state: "me" as const } : await friendshipWith(supabase, me, profile.id);
  const canSee = isMe || relation.state === "friends";

  let skills: Skill[] = [];
  let sessions: Session[] = [];
  let freezes: string[] = [];
  if (canSee) {
    const since = new Date();
    since.setDate(since.getDate() - 400);
    const [{ data: s1 }, { data: s2 }, { data: f1 }] = await Promise.all([
      supabase
        .from("skills")
        .select("id, user_id, name, weekly_goal_days, color, archived")
        .eq("user_id", profile.id)
        .eq("archived", false)
        .order("created_at"),
      supabase
        .from("sessions")
        .select("id, user_id, skill_id, minutes, note, logged_on")
        .eq("user_id", profile.id)
        .gte("logged_on", since.toISOString().slice(0, 10))
        .order("logged_on", { ascending: false }),
      supabase.from("freezes").select("day").eq("user_id", profile.id),
    ]);
    skills = (s1 ?? []) as Skill[];
    sessions = (s2 ?? []) as Session[];
    freezes = (f1 ?? []).map((f) => f.day as string);
  }

  const joined = new Date(profile.created_at).toLocaleDateString(undefined, { month: "long", year: "numeric" });

  return (
    <div className="space-y-6">
      <header className="board flex flex-wrap items-center gap-5 rounded-2xl p-6 sm:p-8">
        <BingoBall username={profile.username} size={84} />
        <div className="min-w-0 flex-1">
          <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">@{profile.username}</h1>
          <p className="text-white/65">Learning on Bingo since {joined}</p>
        </div>

        {relation.state === "me" && (
          <Link href="/friends" className="btn-quiet border-white/30 bg-transparent text-white hover:border-white">
            Find friends
          </Link>
        )}
        {relation.state === "none" && (
          <form action={addFriendById}>
            <input type="hidden" name="id" value={profile.id} />
            <button className="btn">Add friend</button>
          </form>
        )}
        {relation.state === "sent" && <span className="text-white/70">Friend request sent</span>}
        {relation.state === "received" && (
          <form action={acceptFriendRequest}>
            <input type="hidden" name="id" value={relation.id} />
            <button className="btn">Accept friend request</button>
          </form>
        )}
        {relation.state === "friends" && (
          <div className="flex items-center gap-3">
            <span className="rounded-full bg-white/10 px-3 py-1 text-sm">Friends</span>
            <form action={removeFriendship}>
              <input type="hidden" name="id" value={relation.id} />
              <button className="text-sm text-white/60 hover:text-white">Remove</button>
            </form>
          </div>
        )}
      </header>

      {canSee ? (
        <ProfileView skills={skills} sessions={sessions} freezes={freezes} isMe={isMe} username={profile.username} />
      ) : (
        <div className="sheet mx-auto max-w-lg space-y-2 p-8 text-center">
          <h2 className="font-display text-2xl font-bold">Progress is shared with friends</h2>
          <p className="text-pencil">
            Once @{profile.username} accepts your request, you&apos;ll see their grid, runs and weekly cards.
          </p>
        </div>
      )}
    </div>
  );
}
