"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { logSession, type FormState } from "../actions";
import { useTodayKey } from "@/lib/useToday";
import type { Skill } from "@/lib/types";

const QUICK = [15, 30, 45, 60];

export default function LogSessionForm({ skills }: { skills: Skill[] }) {
  const [state, action, pending] = useActionState<FormState, FormData>(logSession, {});
  const [minutes, setMinutes] = useState(30);
  // Default the date to the visitor's local today; null until we're in the browser.
  const todayKey = useTodayKey();
  const [picked, setPicked] = useState<string | null>(null);
  const date = picked ?? todayKey ?? "";
  const noteRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (state.ok && noteRef.current) noteRef.current.value = "";
  }, [state]);

  return (
    <form action={action} className="space-y-3">
      <select name="skill_id" className="input" defaultValue={skills[0]?.id}>
        {skills.map((s) => (
          <option key={s.id} value={s.id}>{s.name}</option>
        ))}
      </select>

      <div className="flex gap-2">
        {QUICK.map((m) => (
          <button
            type="button"
            key={m}
            onClick={() => setMinutes(m)}
            className={`btn-ghost flex-1 ${minutes === m ? "border-emerald-500 bg-emerald-500/10" : ""}`}
          >
            {m}m
          </button>
        ))}
      </div>

      <div className="flex gap-2">
        <label className="flex-1 space-y-1 text-xs text-muted">
          <span>Minutes</span>
          <input
            name="minutes"
            type="number"
            min={1}
            max={1440}
            value={minutes}
            onChange={(e) => setMinutes(Number(e.target.value))}
            className="input"
          />
        </label>
        <label className="flex-1 space-y-1 text-xs text-muted">
          <span>Date</span>
          <input
            name="logged_on"
            type="date"
            value={date}
            max={todayKey ?? undefined}
            onChange={(e) => setPicked(e.target.value)}
            className="input"
          />
        </label>
      </div>

      <textarea
        ref={noteRef}
        name="note"
        maxLength={500}
        rows={2}
        className="input resize-none"
        placeholder="What did you learn? (optional)"
      />

      {state.error && <p className="text-sm text-red-600">{state.error}</p>}
      {state.ok && !pending && <p className="text-sm text-emerald-600">Square filled ✓</p>}

      <button className="btn w-full" disabled={pending || !date}>
        {pending ? "Saving…" : "Fill today's square"}
      </button>
    </form>
  );
}
