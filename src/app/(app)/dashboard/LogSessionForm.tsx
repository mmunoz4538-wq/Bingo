"use client";

import { useActionState, useState } from "react";
import { logSession, type FormState } from "../actions";
import { addDays, fromKey, toKey } from "@/lib/dates";
import { swatch } from "@/lib/colors";
import { formatMinutes } from "@/lib/stats";
import type { Skill } from "@/lib/types";

const QUICK = [10, 20, 30, 45, 60, 90];

type Props = {
  skills: Skill[];
  todayKey: string;
  onLogged: (day: string, skillId: string) => void;
};

export default function LogSessionForm({ skills, todayKey, onLogged }: Props) {
  const yesterdayKey = toKey(addDays(fromKey(todayKey), -1));
  const [skillId, setSkillId] = useState(skills[0]?.id ?? "");
  const [minutes, setMinutes] = useState(30);
  const [day, setDay] = useState<"today" | "yesterday" | "other">("today");
  const [otherDate, setOtherDate] = useState(yesterdayKey);

  const loggedOn = day === "today" ? todayKey : day === "yesterday" ? yesterdayKey : otherDate;

  const [state, action, pending] = useActionState<FormState, FormData>(async (prev, fd) => {
    const result = await logSession(prev, fd);
    if (result.ok && result.loggedOn) onLogged(result.loggedOn, String(fd.get("skill_id")));
    return result;
  }, {});

  const skillName = skills.find((s) => s.id === skillId)?.name ?? "";

  return (
    <form action={action} className="space-y-5">
      <fieldset className="space-y-2">
        <legend className="mb-2 text-sm font-medium">What did you work on?</legend>
        <div className="flex flex-wrap gap-2">
          {skills.map((s) => (
            <label key={s.id}>
              <input
                type="radio"
                name="skill_id"
                value={s.id}
                checked={skillId === s.id}
                onChange={() => setSkillId(s.id)}
                className="peer sr-only"
              />
              <span className="chip">
                <span className="h-2.5 w-2.5 rounded-[2px]" style={{ background: swatch(s.color) }} />
                {s.name}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="space-y-2">
        <legend className="mb-2 text-sm font-medium">For how long?</legend>
        <div className="flex flex-wrap gap-2">
          {QUICK.map((m) => (
            <button
              type="button"
              key={m}
              className="chip tabular-nums"
              data-on={minutes === m}
              onClick={() => setMinutes(m)}
            >
              {m < 60 ? `${m}m` : m === 60 ? "1h" : "1.5h"}
            </button>
          ))}
          <label className="flex items-center gap-2 text-sm text-pencil">
            <input
              name="minutes"
              type="number"
              min={1}
              max={1440}
              value={minutes}
              onChange={(e) => setMinutes(Number(e.target.value))}
              className="input w-20 py-1.5 tabular-nums"
              aria-label="Minutes"
            />
            min
          </label>
        </div>
      </fieldset>

      <fieldset className="space-y-2">
        <legend className="mb-2 text-sm font-medium">When?</legend>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className="chip" data-on={day === "today"} onClick={() => setDay("today")}>
            Today
          </button>
          <button type="button" className="chip" data-on={day === "yesterday"} onClick={() => setDay("yesterday")}>
            Yesterday
          </button>
          <button type="button" className="chip" data-on={day === "other"} onClick={() => setDay("other")}>
            Earlier
          </button>
          {day === "other" && (
            <input
              type="date"
              value={otherDate}
              max={todayKey}
              onChange={(e) => setOtherDate(e.target.value)}
              className="input w-auto py-1.5"
              aria-label="Date"
            />
          )}
        </div>
        <input type="hidden" name="logged_on" value={loggedOn} />
      </fieldset>

      <label className="block space-y-2">
        <span className="text-sm font-medium">What did you learn?</span>
        <textarea
          name="note"
          maxLength={500}
          rows={2}
          className="input resize-none"
          placeholder="Optional. Your friends will see this later on."
        />
      </label>

      {state.error && <p className="text-sm text-danger">{state.error}</p>}

      <button className="btn w-full" disabled={pending || !skillId}>
        {pending ? "Logging…" : `Log ${formatMinutes(minutes || 0)} of ${skillName}`}
      </button>

      {state.ok && !pending && (
        <p className="text-center text-sm text-leaf-deep dark:text-leaf" role="status">
          Logged. {state.loggedOn === todayKey ? "Today's square is filled." : "That day's square is filled."}
        </p>
      )}
    </form>
  );
}
