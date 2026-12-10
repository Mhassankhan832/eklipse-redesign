import type { Metadata } from "next";
import { ArticleCard } from "@/components/article/article-card";
import { allPosts, fold, plainText, summarize } from "@/lib/content";
import { liveCategoryNames } from "@/lib/post-utils";
import { SITE_URL } from "@/data/site";

export const metadata: Metadata = {
  title: "Recherche — Eklipse Magazine",
  description: "Rechercher dans les 56 articles d'Eklipse Magazine.",
  alternates: { canonical: `${SITE_URL}/search/` },
  robots: { index: false, follow: true },
};

/** /search/ exists only for direct links / bookmarks — the header search
 * icon opens the popup on the same page instead. Full-text search over all
 * 56 posts, accent-insensitive. */
export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const sp = await searchParams;
  const rawQ = Array.isArray(sp.q) ? sp.q[0] : sp.q;
  const q = (rawQ ?? "").trim();
  const folded = fold(q);
  const results = q
    ? allPosts.filter((p) => {
        const hay = fold(
          `${plainText(p.title)} ${plainText(p.excerpt)} ${plainText(p.content)} ${liveCategoryNames(p)}`,
        );
        return folded.split(/\s+/).every((w) => hay.includes(w));
      })
    : [];

  return (
    <div className="mx-auto max-w-7xl px-6 py-12 lg:px-10 lg:py-16">
      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">Recherche</p>
      <h1 className="mt-4 font-serif text-4xl leading-tight font-bold text-ink lg:text-5xl">
        {q ? `Résultats pour « ${q} »` : "Recherche"}
      </h1>
      {q && (
        <p className="mt-4 text-base text-muted">
          {results.length} résultat(s) dans les 56 articles du magazine.
        </p>
      )}
      {q && results.length === 0 && (
        <p className="mt-8 text-base text-muted">
          Aucun article ne correspond à cette recherche. Essayez un autre mot.
        </p>
      )}
      {!q && (
        <p className="mt-8 max-w-xl text-base leading-relaxed text-muted">
          Utilisez l’icône de recherche dans l’en-tête pour chercher dans les
          56 articles du magazine — insensible aux accents.
        </p>
      )}
      {results.length > 0 && (
        <div className="mt-10 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((p) => (
            <ArticleCard key={p.slug} post={summarize(p)} />
          ))}
        </div>
      )}
    </div>
  );
}
