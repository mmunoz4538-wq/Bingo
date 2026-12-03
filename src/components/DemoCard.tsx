"use client";

import { useState } from "react";
import { PALETTES } from "@/lib/colors";

const DAYS = ["M", "T", "W", "T", "F", "S", "S"];

// The landing page's one interactive moment: fill the last square, call Bingo.
export default function DemoCard() {
  const [done, setDone] = useState(false);
  const green = PALETTES.green;
  const filled = done ? [0, 2, 3, 4] : [0, 2, 3];

  return (
    <div className="sheet w-full max-w-sm p-6 shadow-[6px_6px_0_var(--rule-strong)]">
      <div className="mb-1 flex items-baseline justify-between">
        <span className="font-display text-xl font-semibold">Spanish</span>
        <span className="text-sm text-pencil">4 days a week</span>
      </div>
      <p className="mb-5 text-sm text-pencil">This week&apos;s card</p>

      <div className="mb-6 grid grid-cols-7 gap-2">
        {DAYS.map((d, i) => {
          const on = filled.includes(i);
          const isToday = i === 4;
          return (
            <div key={i} className="flex flex-col items-center gap-1.5">
              <span
                className={`aspect-square w-full rounded-[5px] border ${on && isToday ? "square-pop" : ""}`}
                style={{
                  background: on ? green[2] : "transparent",
                  borderColor: on ? green[3] : "var(--rule-strong)",
                  borderStyle: on ? "solid" : i > 4 ? "dashed" : "solid",
                }}
              />
              <span className={`text-xs ${isToday ? "font-semibold" : "text-pencil"}`}>{d}</span>
            </div>
          );
        })}
      </div>

      {done ? (
        <div className="flex items-center justify-between">
          <span className="font-display text-3xl font-bold">
            <span className="highlight">Bingo!</span>
          </span>
          <button type="button" className="text-sm text-pencil hover:text-ink" onClick={() => setDone(false)}>
            Undo
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-sm">
            <span className="font-semibold">One more day</span> <span className="text-pencil">for Bingo.</span>
          </p>
          <button type="button" className="btn w-full" onClick={() => setDone(true)}>
            Log 20 min of Spanish
          </button>
        </div>
      )}
    </div>
  );
}
