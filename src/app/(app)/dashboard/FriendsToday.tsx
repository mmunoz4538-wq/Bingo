import Link from "next/link";
import BingoBall from "@/components/BingoBall";
import type { FriendData } from "@/lib/types";

// A line of bingo balls on the dashboard board: who has learned today.
export default function FriendsToday({ friends, todayKey }: { friends: FriendData[]; todayKey: string }) {
  if (friends.length === 0) {
    return (
      <Link href="/friends" className="group flex items-center gap-3 text-white/70 hover:text-white">
        <span className="flex -space-x-2">
          {["a", "m", "k"].map((n) => (
            <span key={n} className="h-8 w-8 rounded-full border-2 border-dashed border-white/30" />
          ))}
        </span>
        <span className="text-sm">Add friends to learn alongside you</span>
      </Link>
    );
  }

  const today = friends.filter((f) => f.sessions.some((s) => s.logged_on === todayKey));
  const names = today.map((f) => `@${f.profile.username}`);
  const text =
    today.length === 0
      ? "None of your friends have learned yet today."
      : today.length === friends.length
        ? `All ${friends.length} of your friends learned today.`
        : names.length <= 2
          ? `${names.join(" and ")} learned today.`
          : `${names.slice(0, 2).join(", ")} and ${names.length - 2} more learned today.`;

  return (
    <Link href="/friends" className="flex flex-wrap items-center gap-3 rounded-xl bg-white/5 p-3 transition hover:bg-white/10">
      <span className="flex -space-x-2">
        {friends.slice(0, 6).map((f) => {
          const on = today.includes(f);
          return (
            <span key={f.profile.id} className={`rounded-full ring-2 ring-[#16233f] ${on ? "" : "opacity-35 grayscale"}`}>
              <BingoBall username={f.profile.username} size={32} />
            </span>
          );
        })}
      </span>
      <span className="text-sm text-white/80">{text}</span>
    </Link>
  );
}
