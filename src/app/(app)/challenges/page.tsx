import { createClient } from "@/lib/supabase/server";
import { loadChallenges } from "@/lib/challenges";
import { loadFriends } from "@/lib/friends";
import ChallengesView from "./ChallengesView";

export default async function ChallengesPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const me = user!.id;

  const [challenges, { friends }] = await Promise.all([
    loadChallenges(supabase, me),
    loadFriends(supabase, me, 1),
  ]);

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="font-display text-5xl font-extrabold tracking-tight">Challenges</h1>
        <p className="max-w-xl text-pencil">
          Pick a stretch of days with friends and a goal, like learning on 20 of the next 30 days.
          Any skill counts. Everyone who reaches the goal wins.
        </p>
      </div>
      <ChallengesView challenges={challenges} friends={friends.map((f) => f.profile)} me={me} />
    </div>
  );
}
