import type { Metadata } from "next";
import { allPosts } from "@/lib/content";
import { AUTHOR_NAME, SITE_URL } from "@/data/site";
import ArticleCard from "@/components/article/article-card";

// Authors — Khim Asriel only: she is the real author of all 56 articles.
// The old WordPress authors page listed demo authors; it is not reproduced.
export const metadata: Metadata = {
  title: "Auteurs — Khim Asriel",
  description:
    "Khim Asriel, rédactrice d’Eklipse Magazine — auteure des 56 articles du magazine.",
  alternates: { canonical: `${SITE_URL}/authors/` },
};

export default function AuthorsPage() {
  const posts = allPosts.filter((p) => p.author === AUTHOR_NAME);
  return (
    <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10 lg:py-24">
      <header className="border-b border-ink pb-8">
        <p className="text-xs font-semibold tracking-[0.25em] text-oxblood uppercase">
          Auteurs
        </p>
        <h1 className="font-display mt-3 text-4xl font-black sm:text-5xl">Khim Asriel</h1>
        <p className="mt-4 max-w-2xl leading-relaxed text-smoke">
          Rédactrice d’Eklipse Magazine — auteure de {posts.length} articles :
          défilés, adresses, hôtels et destinations, de Paris à Marrakech, de
          Dublin à Doha.
        </p>
      </header>
      <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((p, i) => (
          <ArticleCard key={p.slug} post={p} lang="fr" index={i} />
        ))}
      </div>
    </div>
  );
}
