import { createClient } from "@/lib/supabase/server";
import { loadFriends, loadReactions } from "@/lib/friends";
import AddFriendForm from "./AddFriendForm";
import FriendsView from "./FriendsView";
import Requests from "./Requests";

export default async function FriendsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const me = user!.id;

  const [{ friends, requests }, { data: profile }] = await Promise.all([
    loadFriends(supabase, me, 130),
    supabase.from("profiles").select("username").eq("id", me).single(),
  ]);

  const feedIds = friends.flatMap((f) => f.sessions.slice(0, 20).map((s) => s.id));
  const reactions = await loadReactions(supabase, feedIds);

  return (
    <div className="space-y-8">
      <div className="grid gap-6 lg:grid-cols-[1fr_400px] lg:items-end">
        <div className="space-y-2">
          <h1 className="font-display text-5xl font-extrabold tracking-tight">Friends</h1>
          <p className="max-w-xl text-pencil">
            See your friends&apos; runs, their weekly cards, and what they&apos;re learning. They see yours too.
          </p>
        </div>
        <div className="sheet sticker p-5">
          <AddFriendForm myUsername={profile?.username ?? ""} />
        </div>
      </div>

      <Requests requests={requests} />

      <FriendsView friends={friends} reactions={reactions} me={me} />
    </div>
  );
}
