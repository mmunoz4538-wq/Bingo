"use client";

import { useActionState } from "react";
import { applyFreeze, type FormState } from "../actions";

// Shown when yesterday was missed but a freeze can keep the run alive.
// Framed as a repair, not a failure.
export default function RepairRun({ day, run, held }: { day: string; run: number; held: number }) {
  const [state, action, pending] = useActionState<FormState, FormData>(
    async (_prev, fd) => applyFreeze(fd),
    {},
  );
  if (state.ok) return null;

  return (
    <form action={action} className="flex flex-wrap items-center gap-3 rounded-xl border border-[#7cc4ec]/50 bg-[#7cc4ec]/12 p-3">
      <input type="hidden" name="day" value={day} />
      <span className="text-2xl" aria-hidden>❄</span>
      <p className="min-w-0 flex-1 text-sm text-white/85">
        Yesterday&apos;s square is empty. Use a freeze to keep your <strong className="text-white">{run}-day run</strong>.
        <span className="text-white/55"> You have {held}.</span>
      </p>
      <button className="rounded-md bg-[#7cc4ec] px-3 py-1.5 text-sm font-semibold text-[#16233f] hover:bg-[#9ad3f2]" disabled={pending}>
        {pending ? "Freezing…" : "Use a freeze"}
      </button>
      {state.error && <p className="w-full text-sm text-[#ffb4ab]">{state.error}</p>}
    </form>
  );
}
