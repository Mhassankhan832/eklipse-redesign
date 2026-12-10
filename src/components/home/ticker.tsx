"use client";

import Link from "next/link";
import { Marquee } from "@/components/ui/marquee";
import { stripTitleTags, type PostSummary } from "@/lib/post-utils";
import { useReducedMotion } from "@/lib/motion";

/** Headline ticker — Magic UI Marquee, ink on paper with a teal rule.
 * Pauses on hover; static under reduced motion (Tier 1). */
export function HeadlineTicker({ posts }: { posts: PostSummary[] }) {
  const reduced = useReducedMotion();
  return (
    <div className="border-y border-hairline bg-surface py-3" aria-label="Headlines">
      {reduced ? (
        <p className="mx-auto max-w-7xl truncate px-6 text-sm text-muted lg:px-10">
          {posts.map((p) => stripTitleTags(p.title)).join("  ·  ")}
        </p>
      ) : (
        <Marquee pauseOnHover className="[--duration:40s]">
          {posts.map((p) => (
            <Link
              key={p.slug}
              href={`/${p.slug}/`}
              className="flex items-center gap-3 text-sm text-ink hover:text-accent"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
              <span className="font-serif text-base font-bold whitespace-nowrap">
                {stripTitleTags(p.title)}
              </span>
            </Link>
          ))}
        </Marquee>
      )}
    </div>
  );
}
