"use client";

import { useLang } from "@/lib/lang";
import { FEATURED_POSTS } from "@/data/featured";
import { displayTitle } from "@/components/article/article-card";

// One ticker only — the headline strip under the hero.
// Slow (40s loop), pauses on hover, aria-hidden with a static list alternative.
export default function Marquee() {
  const lang = useLang();
  const featured = FEATURED_POSTS;
  const items = featured.map((p) => displayTitle(p, lang));
  const doubled = [...items, ...items];

  return (
    <div className="overflow-hidden border-b border-ink bg-paper py-4" aria-label="À la une">
      <p className="sr-only">{items.join(" · ")}</p>
      <div
        aria-hidden="true"
        className="marquee-track flex w-max items-center gap-8 whitespace-nowrap"
      >
        {doubled.map((title, i) => (
          <span key={i} className="flex items-center gap-8 text-sm font-semibold tracking-[0.2em] uppercase">
            <span>{title}</span>
            <span className="inline-block size-2 rounded-full bg-oxblood" aria-hidden="true" />
          </span>
        ))}
      </div>
    </div>
  );
}
