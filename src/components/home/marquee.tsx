"use client";

import { useLang } from "@/lib/lang";
import { FEATURED_POSTS } from "@/data/featured";
import { displayTitle } from "@/components/article/article-card";

// v3 marquees — Magic UI marquee pattern, light theme:
// 1) headline ticker under the hero (40s loop, pause on hover, teal dots);
// 2) ghost-word band — oversized pale serif "EKLIPSE", 60s loop, decorative.
// Both are aria-hidden with a screen-reader-only static list alternative.
export default function Marquee() {
  const lang = useLang();
  const featured = FEATURED_POSTS;
  const items = featured.map((p) => displayTitle(p, lang));
  const doubled = [...items, ...items];
  const ghost = Array(4).fill("Eklipse — Beauté · Gastronomie · Lifestyle · In&Out — ");

  return (
    <>
      <div className="overflow-hidden border-b border-hairline bg-paper py-4" aria-label="À la une">
        <p className="sr-only">{items.join(" · ")}</p>
        <div
          aria-hidden="true"
          className="marquee-track flex w-max items-center gap-8 whitespace-nowrap"
        >
          {doubled.map((title, i) => (
            <span key={i} className="flex items-center gap-8 text-sm font-semibold tracking-[0.2em] uppercase">
              <span>{title}</span>
              <span className="inline-block size-2 rounded-full bg-accent" aria-hidden="true" />
            </span>
          ))}
        </div>
      </div>

      <div className="overflow-hidden border-b border-hairline bg-surface py-2" aria-hidden="true">
        <div className="marquee-ghost flex w-max whitespace-nowrap">
          {ghost.map((g, i) => (
            <span
              key={i}
              className="font-display pr-4 text-5xl font-bold tracking-tight text-ink/10 select-none sm:text-6xl"
            >
              {g}
            </span>
          ))}
        </div>
      </div>
    </>
  );
}
