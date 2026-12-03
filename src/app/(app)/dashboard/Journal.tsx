"use client";

import { useState } from "react";
import { deleteSession } from "../actions";
import { fromKey } from "@/lib/dates";
import { swatch } from "@/lib/colors";
import { formatMinutes } from "@/lib/stats";
import { useTodayKey } from "@/lib/useToday";
import type { Reaction, Session, Skill } from "@/lib/types";
import Reactions from "@/components/Reactions";

type Props = {
  sessions: Session[];
  skillById: Record<string, Skill>;
  reactions: Reaction[];
  me: string;
  title?: string;
};

function dayLabel(key: string, todayKey: string | null): string {
  if (!todayKey) return key;
  const diff = Math.round((fromKey(todayKey).getTime() - fromKey(key).getTime()) / 86_400_000);
  if (diff === 0) return "Today";
  if (diff === 1) return "Yesterday";
  return fromKey(key).toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" });
}

export default function Journal({ sessions, skillById, reactions, me, title = "Learning journal" }: Props) {
  const todayKey = useTodayKey();
  const [limit, setLimit] = useState(12);
  const shown = sessions.slice(0, limit);

  const groups: { day: string; items: Session[] }[] = [];
  for (const s of shown) {
    const last = groups[groups.length - 1];
    if (last && last.day === s.logged_on) last.items.push(s);
    else groups.push({ day: s.logged_on, items: [s] });
  }

  return (
    <section className="sheet sticker p-5 sm:p-6">
      <h2 className="font-display mb-4 text-xl font-bold">{title}</h2>

      {groups.length === 0 ? (
        <p className="text-pencil">Sessions you log show up here, with your notes.</p>
      ) : (
        <div className="space-y-6">
          {groups.map((g) => {
            const total = g.items.reduce((a, s) => a + s.minutes, 0);
            return (
              <div key={g.day}>
                <div className="mb-2 flex items-baseline justify-between border-b border-rule pb-1.5">
                  <h3 className="font-semibold">{dayLabel(g.day, todayKey)}</h3>
                  <span className="text-sm text-pencil tabular-nums">{formatMinutes(total)}</span>
                </div>
                <ul className="space-y-2">
                  {g.items.map((s) => {
                    const skill = skillById[s.skill_id];
                    return (
                      <li key={s.id} className="group flex items-start gap-3">
                        <span
                          className="mt-1.5 h-3 w-3 shrink-0 rounded-[2px]"
                          style={{ background: swatch(skill?.color ?? "green") }}
                        />
                        <div className="min-w-0 flex-1">
                          <div>
                            <span className="font-medium">{skill?.name ?? "Archived skill"}</span>{" "}
                            <span className="text-pencil">for {formatMinutes(s.minutes)}</span>
                          </div>
                          {s.note && <p className="text-[15px] text-ink/85">{s.note}</p>}
                          <Reactions
                            sessionId={s.id}
                            reactions={reactions.filter((r) => r.session_id === s.id)}
                            me={me}
                            canReact={false}
                          />
                        </div>
                        <RemoveButton id={s.id} />
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>
      )}

      {sessions.length > limit && (
        <button type="button" className="btn-quiet mt-6" onClick={() => setLimit((l) => l + 30)}>
          Show older sessions
        </button>
      )}
    </section>
  );
}

// Two-step remove, so a stray click never deletes a session.
function RemoveButton({ id }: { id: string }) {
  const [armed, setArmed] = useState(false);
  if (!armed) {
    return (
      <button
        type="button"
        onClick={() => setArmed(true)}
        className="text-sm text-pencil opacity-0 transition group-hover:opacity-100 focus:opacity-100"
      >
        Remove
      </button>
    );
  }
  return (
    <form action={deleteSession} className="flex items-center gap-2 text-sm">
      <input type="hidden" name="id" value={id} />
      <button className="font-medium text-danger">Remove session</button>
      <button type="button" className="text-pencil" onClick={() => setArmed(false)}>
        Keep
      </button>
    </form>
  );
}
