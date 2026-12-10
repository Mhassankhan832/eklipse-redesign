"use client";

import { useMemo, useState } from "react";
import { useLang, useT } from "@/lib/lang";
import { FEATURED_SLUGS } from "@/data/site";
import ArticleCard from "@/components/article/article-card";
import Reveal from "@/components/ui/reveal";
import type { PostSummary } from "@/lib/content";

const PAGE = 8;

// Latest stories — newest first, featured 7 excluded (already in the bento),
// load-more reveals 8 at a time. No fake content: only real posts.
export default function LatestStories({ posts }: { posts: PostSummary[] }) {
  const t = useT();
  const lang = useLang();
  const [visible, setVisible] = useState(PAGE);
  const list = useMemo(
    () => posts.filter((p) => !(FEATURED_SLUGS as readonly string[]).includes(p.slug)),
    [posts],
  );
  const shown = list.slice(0, visible);

  return (
    <section aria-label={t("latest")} className="mx-auto max-w-7xl px-6 py-20 lg:px-10 lg:py-32">
      <Reveal>
        <div className="flex items-end justify-between border-b border-ink pb-4">
          <h2 className="font-display text-3xl font-bold sm:text-4xl">{t("latest")}</h2>
          <span className="font-display text-4xl font-black text-oxblood">02</span>
        </div>
      </Reveal>
      <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {shown.map((p, i) => (
          <ArticleCard key={p.slug} post={p} lang={lang} index={i} />
        ))}
      </div>
      {visible < list.length && (
        <div className="mt-12 text-center">
          <button
            type="button"
            onClick={() => setVisible((v) => v + PAGE)}
            className="min-h-12 border border-ink px-8 text-xs font-semibold tracking-[0.25em] uppercase transition-colors hover:bg-oxblood hover:text-paper"
          >
            {t("loadMore")} ({list.length - visible})
          </button>
        </div>
      )}
    </section>
  );
}
