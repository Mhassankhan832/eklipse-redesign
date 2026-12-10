"use client";

import { useState } from "react";
import { ArticleCard } from "@/components/article/article-card";
import { InteractiveHoverButton } from "@/components/ui/interactive-hover-button";
import { Reveal } from "@/components/ui/reveal";
import { useLang, useT } from "@/lib/lang";
import type { PostSummary } from "@/lib/post-utils";

const PAGE = 9;

/** Category grid — lead story handled by the page; the uniform 3-col grid
 * loads 9 more at a time. Meta order everywhere: category — date / title /
 * deck (see ArticleCard). */
export function CategoryGrid({ posts }: { posts: PostSummary[] }) {
  const lang = useLang();
  const t = useT();
  const [shown, setShown] = useState(PAGE);
  const visible = posts.slice(0, shown);

  return (
    <>
      <div className="mt-10 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((p, i) => (
          <Reveal key={p.slug} delay={(i % 3) * 0.06}>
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
    </>
  );
}
