"use client";

import { useEffect, useState } from "react";
import { useT } from "@/lib/lang";

export interface TocHeading {
  id: string;
  text: string;
  level: number;
}

// Sticky TOC rail with active-heading highlight (IntersectionObserver).
// Rendered only when the article actually has h2/h3 headings.
export default function Toc({ headings }: { headings: TocHeading[] }) {
  const t = useT();
  const [active, setActive] = useState<string>(headings[0]?.id ?? "");

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { rootMargin: "-15% 0px -70% 0px" },
    );
    for (const h of headings) {
      const el = document.getElementById(h.id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, [headings]);

  return (
    <nav aria-label={t("contents")} className="sticky top-28 hidden lg:block">
      <h2 className="text-xs font-semibold tracking-[0.25em] text-oxblood uppercase">
        {t("contents")}
      </h2>
      <ol className="mt-4 space-y-2 border-l border-ink/15">
        {headings.map((h) => (
          <li key={h.id} className={h.level === 3 ? "pl-4" : ""}>
            <a
              href={`#${h.id}`}
              aria-current={active === h.id ? "true" : undefined}
              className={`-ml-px block border-l-2 py-1 pl-3 text-sm leading-snug transition-colors ${
                active === h.id
                  ? "border-oxblood font-semibold text-oxblood"
                  : "border-transparent text-smoke hover:text-ink"
              }`}
            >
              {h.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
