import Link from "next/link";
import BingoBall from "@/components/BingoBall";
import { acceptFriendRequest, removeFriendship } from "./actions";
import type { FriendRequest } from "@/lib/types";

export default function Requests({ requests }: { requests: FriendRequest[] }) {
  const incoming = requests.filter((r) => r.direction === "incoming");
  const outgoing = requests.filter((r) => r.direction === "outgoing");
  if (requests.length === 0) return null;

  return (
    <section className="grid gap-6 md:grid-cols-2">
      {incoming.length > 0 && (
        <div className="sheet sticker border-ink p-5">
          <h2 className="font-display mb-3 text-xl font-bold">
            {incoming.length === 1 ? "1 person wants to be friends" : `${incoming.length} people want to be friends`}
          </h2>
          <ul className="space-y-3">
            {incoming.map((r) => (
              <li key={r.id} className="flex items-center gap-3">
                <BingoBall username={r.profile.username} size={36} />
                <Link href={`/u/${r.profile.username}`} className="flex-1 font-semibold hover:underline">
                  @{r.profile.username}
                </Link>
                <form action={acceptFriendRequest}>
                  <input type="hidden" name="id" value={r.id} />
                  <button className="btn py-1.5">Accept</button>
                </form>
                <form action={removeFriendship}>
                  <input type="hidden" name="id" value={r.id} />
                  <button className="btn-quiet py-1.5">Decline</button>
                </form>
              </li>
            ))}
          </ul>
        </div>
      )}

      {outgoing.length > 0 && (
        <div className="sheet p-5">
          <h2 className="font-display mb-3 text-xl font-bold">Waiting for a reply</h2>
          <ul className="space-y-3">
            {outgoing.map((r) => (
              <li key={r.id} className="flex items-center gap-3">
                <BingoBall username={r.profile.username} size={32} />
                <span className="flex-1 font-medium">@{r.profile.username}</span>
                <form action={removeFriendship}>
                  <input type="hidden" name="id" value={r.id} />
                  <button className="text-sm text-pencil hover:text-ink">Cancel request</button>
                </form>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
