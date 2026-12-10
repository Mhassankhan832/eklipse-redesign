import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  allPosts,
  getLiveCategory,
  getPostsByCategory,
  summarize,
} from "@/lib/content";
import { LIVE_CATEGORIES, SITE_URL } from "@/data/site";
import CategoryGrid from "./category-grid";

export function generateStaticParams() {
  return LIVE_CATEGORIES.map((c) => ({ slug: c.slug }));
}

// Unknown category slugs must answer a real HTTP 404.
export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const cat = getLiveCategory(slug);
  if (!cat) return {};
  const count = getPostsByCategory(allPosts, cat.slug).length;
  return {
    title: `${cat.nameFr} — ${count} articles`,
    description: cat.introFr,
    alternates: { canonical: `${SITE_URL}/category/${cat.slug}/` },
    openGraph: {
      title: `${cat.nameFr} — Eklipse Magazine`,
      description: cat.introFr,
      url: `${SITE_URL}/category/${cat.slug}/`,
    },
  };
}

// v3 category page — full redesign: hero band (kicker, giant serif name,
// intro, hairline rule, lead line) → lead story large → uniform 3-col grid
// (flush alignment, same meta order everywhere) → load more.
export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const cat = getLiveCategory(slug);
  if (!cat) notFound();
  const posts = getPostsByCategory(allPosts, cat.slug);
  const [first] = posts;

  return (
    <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10 lg:py-24">
      <header className="border-b border-hairline pb-10">
        <p className="text-xs font-semibold tracking-[0.25em] text-accent uppercase">
          Rubrique — {posts.length} articles
        </p>
        <h1 className="font-display mt-4 text-5xl leading-none font-bold text-ink sm:text-7xl">
          {cat.nameFr}
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
          {cat.introFr}
        </p>
        {first && (
          <p className="mt-6 text-sm text-muted">
            <span className="mr-2 inline-block size-2 rounded-full bg-accent" aria-hidden="true" />
            À la une :{" "}
            <a href={`/${first.slug}/`} className="font-semibold text-ink underline-offset-4 hover:text-accent hover:underline">
              {first.title.replace(/<[^>]+>/g, "")}
            </a>
          </p>
        )}
      </header>
      <CategoryGrid posts={posts.map(summarize)} />
    </div>
  );
}
