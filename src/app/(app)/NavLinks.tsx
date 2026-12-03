"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/dashboard", label: "Today" },
  { href: "/friends", label: "Friends" },
  { href: "/challenges", label: "Challenges" },
  { href: "/skills", label: "Skills" },
];

export default function NavLinks() {
  const path = usePathname();
  return (
    <div className="flex gap-0.5 sm:gap-1">
      {LINKS.map((l) => {
        const active = path.startsWith(l.href);
        return (
          <Link
            key={l.href}
            href={l.href}
            aria-current={active ? "page" : undefined}
            className={`rounded-md px-2 py-1.5 text-[13px] sm:px-3 sm:text-sm font-medium transition ${
              active ? "bg-ink text-paper" : "text-pencil hover:text-ink"
            }`}
          >
            {l.label}
          </Link>
        );
      })}
    </div>
  );
}
