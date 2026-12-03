"use client";

import { useActionState, useState } from "react";
import { addSkill, type FormState } from "../actions";
import { SKILL_COLORS } from "@/lib/types";
import { swatch } from "@/lib/colors";

const IDEAS = ["Spanish", "Guitar", "Python", "Drawing", "Calculus", "Chess"];

// Written as a sentence on purpose: committing reads stronger than filling a form.
export default function AddSkillForm({ atLimit }: { atLimit: boolean }) {
  const [name, setName] = useState("");
  const [state, action, pending] = useActionState<FormState, FormData>(async (prev, fd) => {
    const result = await addSkill(prev, fd);
    if (result.ok) setName("");
    return result;
  }, {});
  const [goal, setGoal] = useState(4);
  const [color, setColor] = useState<string>(SKILL_COLORS[0]);

  if (atLimit) {
    return (
      <p className="text-pencil">
        You&apos;re tracking five skills, the most at once. Archive one to make room for something new.
      </p>
    );
  }

  return (
    <form action={action} className="space-y-5">
      <p className="font-display text-2xl leading-relaxed font-medium sm:text-[28px]">
        I&apos;m learning{" "}
        <input
          name="name"
          required
          maxLength={40}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Spanish"
          aria-label="Skill name"
          className="font-display w-44 border-b-2 border-dashed border-pencil/60 bg-transparent px-1 text-ink outline-none placeholder:text-pencil/40 focus:border-leaf sm:w-56"
        />{" "}
        and I&apos;ll show up{" "}
        <select
          name="weekly_goal_days"
          value={goal}
          onChange={(e) => setGoal(Number(e.target.value))}
          aria-label="Days per week"
          className="font-display border-b-2 border-dashed border-pencil/60 bg-transparent px-1 text-ink outline-none focus:border-leaf"
        >
          {[1, 2, 3, 4, 5, 6, 7].map((n) => (
            <option key={n} value={n}>{n} {n === 1 ? "day" : "days"}</option>
          ))}
        </select>{" "}
        a week.
      </p>

      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="mr-1 text-pencil">Need an idea?</span>
        {IDEAS.map((idea) => (
          <button key={idea} type="button" className="chip py-1" onClick={() => setName(idea)}>
            {idea}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-4 border-t border-rule pt-5">
        <fieldset className="flex items-center gap-2">
          <legend className="sr-only">Color</legend>
          <span className="mr-1 text-sm text-pencil">Square color</span>
          {SKILL_COLORS.map((c) => (
            <label key={c} className="cursor-pointer">
              <input
                type="radio"
                name="color"
                value={c}
                checked={color === c}
                onChange={() => setColor(c)}
                className="peer sr-only"
              />
              <span
                className="block h-7 w-7 rounded-[5px] ring-offset-2 ring-offset-sheet peer-checked:ring-2 peer-checked:ring-ink peer-focus-visible:ring-2 peer-focus-visible:ring-leaf"
                style={{ background: swatch(c) }}
                title={c}
              />
            </label>
          ))}
        </fieldset>
        <button className="btn ml-auto" disabled={pending || !name.trim()}>
          {pending ? "Adding…" : "Commit to it"}
        </button>
      </div>

      {state.error && <p className="text-sm text-danger">{state.error}</p>}
    </form>
  );
}
