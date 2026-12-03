"use client";

import { useEffect } from "react";
import { PALETTES } from "@/lib/colors";

const CONFETTI = Object.values(PALETTES).flatMap((p) => [p[1], p[2]]).concat(["#ffe45c", "#ffe45c"]);

type Props = { skillName: string; goal: number; onDone: () => void };

// Full-screen "Bingo!" moment when a log completes a weekly card.
export default function BingoCelebration({ skillName, goal, onDone }: Props) {
  useEffect(() => {
    const t = setTimeout(onDone, 3200);
    return () => clearTimeout(t);
  }, [onDone]);

  const pieces = Array.from({ length: 48 }, (_, i) => {
    const r = (Math.sin(i * 91.7) + 1) / 2;
    const r2 = (Math.sin(i * 37.3) + 1) / 2;
    return {
      left: `${r * 100}%`,
      delay: `${r2 * 0.5}s`,
      duration: `${1.6 + r * 1.2}s`,
      size: 8 + Math.round(r2 * 10),
      color: CONFETTI[i % CONFETTI.length],
      spin: `${(r - 0.5) * 720}deg`,
    };
  });

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-50 flex cursor-pointer items-center justify-center bg-ink/40 p-6 backdrop-blur-[2px]"
      onClick={onDone}
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        {pieces.map((p, i) => (
          <span
            key={i}
            className="confetti absolute top-0 rounded-[2px]"
            style={
              {
                left: p.left,
                width: p.size,
                height: p.size,
                background: p.color,
                animationDelay: p.delay,
                animationDuration: p.duration,
                "--spin": p.spin,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      <div className="bingo-stamp sheet relative px-10 py-8 text-center shadow-[8px_8px_0_var(--ink)]">
        <div className="font-display text-7xl font-extrabold tracking-tight sm:text-8xl">
          <span className="highlight">Bingo!</span>
        </div>
        <p className="mt-3 text-lg">
          <strong>{skillName}</strong>: {goal} of {goal} days this week.
        </p>
        <p className="mt-1 text-sm text-pencil">Your friends will see it on your card.</p>
      </div>
    </div>
  );
}
