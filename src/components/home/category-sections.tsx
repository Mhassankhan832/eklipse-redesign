"use client";

import Link from "next/link";
import { ArticleCard } from "@/components/article/article-card";
import { Reveal } from "@/components/ui/reveal";
import { useLang } from "@/lib/lang";
import { categoryName } from "@/lib/content";
import { CATEGORY_COUNTS, type LiveCategory } from "@/data/site";
import type { PostSummary } from "@/lib/post-utils";

export interface CategoryBand {
  cat: LiveCategory;
  posts: PostSummary[];
}

/** The four category bands (01–04), alternating paper / surface.
 * Each band: number + name + intro, lead story large (16:10), then up to
 * 2 uniform cards. Data arrives as slim summaries from the server page. */
export function CategorySections({ bands }: { bands: CategoryBand[] }) {
  const lang = useLang();
  return (
    <>
      {bands.map(({ cat, posts }, i) => {
        const [lead, ...rest] = posts;
        if (!lead) return null;
        return (
          <section
            key={cat.slug}
            className={i % 2 === 1 ? "border-y border-hairline bg-surface" : ""}
          >
            <div className="mx-auto max-w-7xl px-6 py-20 lg:px-10 lg:py-24">
              <Reveal>
                <div className="flex flex-wrap items-end justify-between gap-6 border-b border-hairline pb-5">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">
                      {String(i + 1).padStart(2, "0")} — {categoryName(cat, lang)}
                    </p>
                    <h2 className="mt-2 font-serif text-3xl leading-tight font-bold text-ink lg:text-4xl">
                      {categoryName(cat, lang)}
                    </h2>
                    <p className="mt-2 max-w-xl text-base text-muted">
                      {lang === "fr" ? cat.introFr : cat.introEn}
                    </p>
                  </div>
                  <Link
                    href={`/category/${cat.slug}/`}
                    className="link-sweep text-sm font-semibold text-ink"
                  >
                    {lang === "fr" ? "Tout voir" : "View all"} ({CATEGORY_COUNTS[cat.slug]}) →
                  </Link>
                </div>
              </Reveal>
              <div className="mt-8 grid gap-8 lg:grid-cols-2">
                <Reveal>
                  <ArticleCard post={lead} lang={lang} imageRatio="16/10" />
                </Reveal>
                <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-1 lg:gap-6">
                  {rest.slice(0, 2).map((p, j) => (
                    <Reveal key={p.slug} delay={0.1 + j * 0.08}>
                      <ArticleCard post={p} lang={lang} />
                    </Reveal>
                  ))}
                </div>
              </div>
            </div>
          </section>
        );
      })}
    </>
  );
}
