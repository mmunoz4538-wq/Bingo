"use client";

import { useActionState, useEffect, useRef } from "react";
import { addSkill, type FormState } from "../actions";
import { SKILL_COLORS } from "@/lib/types";

const SWATCH: Record<string, string> = {
  green: "#40c463",
  blue: "#4dabf7",
  purple: "#9775fa",
  orange: "#ffa94d",
  pink: "#f783ac",
};

export default function AddSkillForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(addSkill, {});
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={action} className="grid gap-4 sm:grid-cols-[1fr_auto]">
      <label className="block space-y-1 text-sm">
        <span>Skill</span>
        <input name="name" required maxLength={40} className="input" placeholder="Spanish, guitar, calculus…" />
      </label>
      <label className="block space-y-1 text-sm">
        <span>Weekly goal</span>
        <select name="weekly_goal_days" defaultValue="4" className="input">
          {[1, 2, 3, 4, 5, 6, 7].map((n) => (
            <option key={n} value={n}>{n} day{n > 1 ? "s" : ""} / week</option>
          ))}
        </select>
      </label>

      <fieldset className="flex items-center gap-2 text-sm sm:col-span-2">
        <legend className="sr-only">Color</legend>
        <span className="mr-1">Color</span>
        {SKILL_COLORS.map((c, i) => (
          <label key={c} className="cursor-pointer">
            <input type="radio" name="color" value={c} defaultChecked={i === 0} className="peer sr-only" />
            <span
              className="block h-6 w-6 rounded-full ring-offset-2 peer-checked:ring-2 peer-checked:ring-foreground"
              style={{ background: SWATCH[c] }}
              title={c}
            />
          </label>
        ))}
        <button className="btn ml-auto" disabled={pending}>
          {pending ? "Adding…" : "Add skill"}
        </button>
      </fieldset>

      {state.error && <p className="text-sm text-red-600 sm:col-span-2">{state.error}</p>}
    </form>
  );
}
