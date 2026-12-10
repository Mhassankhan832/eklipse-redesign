import type { Metadata } from "next";
import { allPosts } from "@/lib/content";
import { SITE_URL } from "@/data/site";
import ArticleCard from "@/components/article/article-card";

export const metadata: Metadata = {
  title: "Blog — Tous les articles",
  description: "Tous les articles d’Eklipse Magazine : beauté, gastronomie, lifestyle, mode et culture.",
  alternates: { canonical: `${SITE_URL}/blog/` },
};

export default function BlogPage() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10 lg:py-24">
      <header className="border-b border-ink pb-8">
        <p className="text-xs font-semibold tracking-[0.25em] text-oxblood uppercase">
          Eklipse Magazine — {allPosts.length} articles
        </p>
        <h1 className="font-display mt-3 text-4xl font-black sm:text-6xl">Blog</h1>
        <p className="mt-4 max-w-2xl leading-relaxed text-smoke">
          Tous les articles du magazine, du plus récent au plus ancien.
        </p>
      </header>
      <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {allPosts.map((p, i) => (
          <ArticleCard key={p.slug} post={p} lang="fr" index={i} />
        ))}
      </div>
    </div>
  );
}
