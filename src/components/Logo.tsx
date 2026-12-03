// A 3×3 bingo card with a diagonal line of filled squares.
export function LogoMark({ size = 22 }: { size?: number }) {
  const filled = new Set([0, 4, 8, 2]);
  const c = size / 3;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden>
      {Array.from({ length: 9 }, (_, i) => (
        <rect
          key={i}
          x={(i % 3) * c + 1}
          y={Math.floor(i / 3) * c + 1}
          width={c - 2}
          height={c - 2}
          rx={1.5}
          fill={filled.has(i) ? "var(--leaf)" : "var(--empty)"}
        />
      ))}
    </svg>
  );
}

export function Wordmark({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <LogoMark />
      <span className={`font-display text-xl font-bold tracking-tight ${compact ? "hidden sm:inline" : ""}`}>Bingo</span>
    </span>
  );
}
