"use client";

import { useState } from "react";
import { useLang, useT } from "@/lib/lang";
import ArticleCard from "@/components/article/article-card";
import type { PostSummary } from "@/lib/content";

const PAGE = 9;

// Category article grid — first story featured large, then staggered
// load-more (9 at a time). Client only for the load-more state.
export default function CategoryGrid({ posts }: { posts: PostSummary[] }) {
  const t = useT();
  const lang = useLang();
  const [visible, setVisible] = useState(PAGE);
  const [first, ...rest] = posts;
  const shown = rest.slice(0, visible);

  return (
    <>
      {first && (
        <div className="mt-10">
          <ArticleCard post={first} lang={lang} index={0} large />
        </div>
      )}
      <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((p, i) => (
          <ArticleCard key={p.slug} post={p} lang={lang} index={i + 1} />
        ))}
      </div>
      {visible < rest.length && (
        <div className="mt-12 text-center">
          <button
            type="button"
            onClick={() => setVisible((v) => v + PAGE)}
            className="min-h-12 border border-ink px-8 text-xs font-semibold tracking-[0.25em] uppercase transition-colors hover:bg-oxblood hover:text-paper"
          >
            {t("loadMore")} ({rest.length - visible})
          </button>
        </div>
      )}
    </>
  );
}
