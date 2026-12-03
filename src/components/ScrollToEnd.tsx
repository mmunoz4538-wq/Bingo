"use client";

import { useEffect, useRef } from "react";

// Horizontal scroller that starts at the right edge, so narrow screens
// show the most recent weeks of a grid first.
export default function ScrollToEnd({ className, children }: { className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (el) el.scrollLeft = el.scrollWidth;
  });
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
