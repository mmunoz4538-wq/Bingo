"use client";

import { useMemo } from "react";
import ContributionGrid from "./ContributionGrid";
import { toKey } from "@/lib/dates";

// A fake, pleasant-looking grid for the landing page, built in the browser
// so it always ends at the visitor's today.
export default function DemoGrid() {
  const data = useMemo(() => {
    const out: Record<string, number> = {};
    const today = new Date();
    for (let i = 0; i < 371; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const seed = Math.sin((i + 1) * 12.9898) * 43758.5453;
      const r = seed - Math.floor(seed);
      if (r > 0.25 + i / 1000) out[toKey(d)] = Math.round(r * 90);
    }
    return out;
  }, []);

  return <ContributionGrid data={data} color="green" cell={13} gap={3} label="Example year of learning" />;
}
