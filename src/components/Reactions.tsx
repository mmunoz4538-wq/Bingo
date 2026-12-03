"use client";

import { useOptimistic, useTransition } from "react";
import { toggleReaction } from "@/app/(app)/actions";
import type { Reaction } from "@/lib/types";

const KINDS = [
  { kind: "fire", emoji: "🔥", label: "Fire" },
  { kind: "clap", emoji: "👏", label: "Clap" },
] as const;

type Props = { sessionId: string; reactions: Reaction[]; me: string; canReact: boolean };

// Kudos-style: one tap, no typing. Tapping again takes it back.
export default function Reactions({ sessionId, reactions, me, canReact }: Props) {
  const [, startTransition] = useTransition();
  const [optimistic, setOptimistic] = useOptimistic(
    reactions,
    (state: Reaction[], kind: "fire" | "clap") => {
      const mine = state.find((r) => r.kind === kind && r.user_id === me);
      return mine
        ? state.filter((r) => r !== mine)
        : [...state, { id: `tmp-${kind}`, session_id: sessionId, user_id: me, kind, username: "you" }];
    },
  );

  if (!canReact && optimistic.length === 0) return null;

  return (
    <div className="mt-1.5 flex gap-1.5">
      {KINDS.map(({ kind, emoji, label }) => {
        const list = optimistic.filter((r) => r.kind === kind);
        const mine = list.some((r) => r.user_id === me);
        if (!canReact && list.length === 0) return null;
        const names = list.map((r) => (r.user_id === me ? "you" : `@${r.username ?? "friend"}`)).join(", ");
        return (
          <button
            key={kind}
            type="button"
            disabled={!canReact}
            title={names ? `${label} from ${names}` : `Give a ${label.toLowerCase()}`}
            aria-pressed={mine}
            aria-label={`${label}${list.length ? `, ${list.length}` : ""}`}
            onClick={() =>
              startTransition(async () => {
                setOptimistic(kind);
                await toggleReaction(sessionId, kind);
              })
            }
            className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-semibold tabular-nums transition active:scale-110 disabled:cursor-default ${
              mine ? "border-ink bg-marker text-[#16233f]" : "border-rule-strong bg-sheet text-pencil hover:border-pencil"
            }`}
          >
            <span aria-hidden>{emoji}</span>
            {list.length > 0 && list.length}
          </button>
        );
      })}
    </div>
  );
}
