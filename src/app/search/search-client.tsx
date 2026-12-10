"use client";

import { useMemo, useState } from "react";
import { Search as SearchIcon } from "lucide-react";
import { useLang, useT } from "@/lib/lang";
import { fold, liveCategoryNames } from "@/lib/post-utils";
import ArticleCard from "@/components/article/article-card";
import type { Post } from "@/lib/content";

// Real client-side search over the imported content — accent-insensitive,
// honest empty state, no fake results.
export default function SearchClient({ posts, initialQ = "" }: { posts: Post[]; initialQ?: string }) {
  const t = useT();
  const lang = useLang();
  const [q, setQ] = useState(initialQ);

  const results = useMemo(() => {
    const query = fold(q.trim());
    if (!query) return null;
    return posts.filter((p) => {
      const hay = fold(
        `${p.title} ${p.excerpt} ${p.content} ${p.categories.map((c) => c.name).join(" ")} ${liveCategoryNames(p)}`,
      );
      return query.split(/\s+/).every((w) => hay.includes(w));
    });
  }, [q, posts]);

  return (
    <div>
      <form
        role="search"
        onSubmit={(e) => e.preventDefault()}
        className="mx-auto mt-10 flex max-w-2xl items-center gap-3 border border-ink px-4"
      >
        <SearchIcon className="size-5 shrink-0 text-muted" aria-hidden="true" />
        <label htmlFor="search-input" className="sr-only">
          {t("searchPlaceholder")}
        </label>
        <input
          id="search-input"
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t("searchPlaceholder")}
          autoFocus
          className="min-h-14 flex-1 bg-transparent text-base outline-none placeholder:text-muted"
        />
      </form>
      <p className="mt-4 text-center text-sm text-muted">{t("searchHint")}</p>

      {results === null ? null : results.length === 0 ? (
        <p role="status" className="mx-auto mt-16 max-w-xl border-y border-ink/15 py-10 text-center text-lg">
          {t("searchEmpty")}
        </p>
      ) : (
        <>
          <p role="status" className="mt-10 text-sm font-semibold">
            {results.length} {t("searchResults")} — «&nbsp;{q.trim()}&nbsp;»
          </p>
          <div className="mt-6 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((p, i) => (
              <ArticleCard key={p.slug} post={p} lang={lang} index={i} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
