"use client";

import Link from "next/link";
import { useState } from "react";
import { archiveSkill, updateSkillGoal } from "../actions";
import { swatch } from "@/lib/colors";
import { formatHours } from "@/lib/stats";
import type { Skill } from "@/lib/types";

type Props = { skill: Skill; minutes: number; count: number };

export default function SkillRow({ skill, minutes, count }: Props) {
  const [confirming, setConfirming] = useState(false);

  return (
    <li className="flex flex-wrap items-center gap-x-5 gap-y-3 px-5 py-4">
      <span className="h-4 w-4 shrink-0 rounded-[3px]" style={{ background: swatch(skill.color) }} />
      <div className="min-w-0 flex-1">
        <Link href={`/skills/${skill.id}`} className="font-display text-lg font-semibold hover:underline">
          {skill.name}
        </Link>
        <div className="text-sm text-pencil">
          {count === 0
            ? "No sessions yet"
            : `${formatHours(minutes)} h across ${count} ${count === 1 ? "session" : "sessions"}`}
        </div>
      </div>

      <form action={updateSkillGoal} className="flex items-center gap-2 text-sm">
        <input type="hidden" name="id" value={skill.id} />
        <label htmlFor={`goal-${skill.id}`} className="text-pencil">Goal</label>
        <select
          id={`goal-${skill.id}`}
          name="weekly_goal_days"
          defaultValue={skill.weekly_goal_days}
          className="input w-auto py-1.5"
          onChange={(e) => e.currentTarget.form?.requestSubmit()}
        >
          {[1, 2, 3, 4, 5, 6, 7].map((n) => (
            <option key={n} value={n}>{n} {n === 1 ? "day" : "days"} a week</option>
          ))}
        </select>
      </form>

      {confirming ? (
        <form action={archiveSkill} className="flex items-center gap-3 text-sm">
          <input type="hidden" name="id" value={skill.id} />
          <button className="font-medium text-danger">Archive {skill.name}</button>
          <button type="button" className="text-pencil" onClick={() => setConfirming(false)}>
            Keep
          </button>
        </form>
      ) : (
        <button type="button" className="text-sm text-pencil hover:text-ink" onClick={() => setConfirming(true)}>
          Archive
        </button>
      )}
    </li>
  );
}
