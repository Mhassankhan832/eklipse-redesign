"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatedList } from "@/components/ui/animated-list";
import { ArticleCard } from "@/components/article/article-card";
import { InteractiveHoverButton } from "@/components/ui/interactive-hover-button";
import { Reveal } from "@/components/ui/reveal";
import { useLang, useT } from "@/lib/lang";
import { formatDate, mapPostToLiveCategory, stripTitleTags, type PostSummary } from "@/lib/post-utils";
import { categoryName, getLiveCategory } from "@/lib/content";

const PAGE = 8;

/**
 * Latest stories — newest-first river of uniform cards + Load More (8 at a
 * time). Above the river, a Magic UI AnimatedList builds the "latest
 * headlines" stack once (newest on top; it does not loop — it is a
 * build-up, not a ticker).
 */
export function LatestStories({ posts }: { posts: PostSummary[] }) {
  const lang = useLang();
  const t = useT();
  const [shown, setShown] = useState(PAGE);
  const visible = useMemo(() => posts.slice(0, shown), [posts, shown]);
  const headlines = useMemo(() => posts.slice(0, 5), [posts]);

  return (
    <section className="mx-auto max-w-7xl px-6 py-20 lg:px-10 lg:py-24">
      <Reveal>
        <div className="flex items-end justify-between gap-6 border-b border-hairline pb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">
              {t("latest")}
            </p>
            <h2 className="mt-2 font-serif text-3xl leading-tight font-bold text-ink lg:text-4xl">
              {t("latest")}
            </h2>
          </div>
          <p className="hidden text-sm text-muted md:block">
            {posts.length} {t("articlesCount")}
          </p>
        </div>
      </Reveal>

      {/* Latest headlines stack — builds up once */}
      <div className="mt-8 border border-hairline bg-surface p-5">
        <p className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-accent">
          {lang === "fr" ? "Les derniers titres" : "Latest headlines"}
        </p>
        {/* AnimatedList reverses its children (newest on top), so the
            headlines are passed oldest-first. */}
        <AnimatedList delay={700} className="gap-0">
          {[...headlines].reverse().map((p) => {
            const i = headlines.findIndex((h) => h.slug === p.slug);
            const cat = getLiveCategory(mapPostToLiveCategory(p));
            return (
              <Link
                key={p.slug}
                href={`/${p.slug}/`}
                className="flex items-baseline gap-4 border-b border-hairline py-3 last:border-b-0"
              >
                <span className="font-serif text-lg font-bold text-teal-7">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="link-sweep font-serif text-lg leading-snug font-bold text-ink">
                  {stripTitleTags(p.title)}
                </span>
                <span className="ml-auto hidden shrink-0 text-xs text-muted sm:inline">
                  {cat ? categoryName(cat, lang) : ""} — {formatDate(p.date, lang)}
                </span>
              </Link>
            );
          })}
        </AnimatedList>
      </div>

      <div className="mt-10 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
        {visible.map((p, i) => (
          <Reveal key={p.slug} delay={(i % 4) * 0.06}>
            <ArticleCard post={p} lang={lang} />
          </Reveal>
        ))}
      </div>

      {shown < posts.length && (
        <div className="mt-12 flex justify-center">
          <InteractiveHoverButton
            onClick={() => setShown((s) => Math.min(s + PAGE, posts.length))}
            className="border-accent bg-paper text-ink hover:bg-accent-soft"
          >
            {t("loadMore")}
          </InteractiveHoverButton>
        </div>
      )}
    </section>
  );
}
