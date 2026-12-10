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
      <header className="border-b border-ink pb-8">
        <p className="text-xs font-semibold tracking-[0.25em] text-oxblood uppercase">
          Rubrique — {posts.length} articles
        </p>
        <h1 className="font-display mt-3 text-4xl font-black sm:text-6xl">
          {cat.nameFr}
        </h1>
        <p className="mt-4 max-w-2xl leading-relaxed text-smoke">{cat.introFr}</p>
        {first && (
          <p className="mt-4 text-sm">
            <span className="text-oxblood">●</span> À la une :{" "}
            <a href={`/${first.slug}/`} className="font-semibold underline-offset-4 hover:underline">
              {first.title.replace(/<[^>]+>/g, "")}
            </a>
          </p>
        )}
      </header>
      <CategoryGrid posts={posts.map(summarize)} />
    </div>
  );
}
