import Link from "next/link";
import { LIVE_CATEGORIES, type LiveCategory } from "@/data/site";
import {
  allPosts,
  getPostsByCategory,
} from "@/lib/content";
import ArticleCard from "@/components/article/article-card";
import Reveal from "@/components/ui/reveal";

// Homepage category sections — server-rendered (French default; the
// client bento/header carry the EN toggle for nav + headings).
// Each section: number, name, real count, intro, featured story + 2 more.
export default function CategorySections() {
  return (
    <>
      {LIVE_CATEGORIES.map((cat: LiveCategory, ci) => {
        const posts = getPostsByCategory(allPosts, cat.slug);
        if (posts.length === 0) return null;
        const [first, ...rest] = posts;
        return (
          <section
            key={cat.slug}
            aria-label={cat.nameFr}
            className={ci % 2 === 1 ? "bg-surface" : "bg-paper"}
          >
            <div className="mx-auto max-w-7xl px-6 py-20 lg:px-10 lg:py-24">
              <Reveal>
                <div className="flex flex-wrap items-end justify-between gap-4 border-b border-ink pb-4">
                  <div>
                    <p className="text-xs font-semibold tracking-[0.25em] text-accent uppercase">
                      Rubrique {String(ci + 1).padStart(2, "0")} — {posts.length} articles
                    </p>
                    <h2 className="font-display mt-2 text-3xl font-bold sm:text-4xl">
                      {cat.nameFr}
                    </h2>
                    <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
                      {cat.introFr}
                    </p>
                  </div>
                  <Link
                    href={`/category/${cat.slug}/`}
                    className="border border-ink px-5 py-3 text-xs font-semibold tracking-[0.25em] uppercase transition-colors hover:bg-accent hover:text-paper"
                  >
                    Tout voir
                  </Link>
                </div>
              </Reveal>
              <div className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                <div className="lg:col-span-1">
                  <ArticleCard post={first} lang="fr" index={0} />
                </div>
                {rest.slice(0, 2).map((p, i) => (
                  <ArticleCard key={p.slug} post={p} lang="fr" index={i + 1} />
                ))}
              </div>
            </div>
          </section>
        );
      })}
    </>
  );
}
