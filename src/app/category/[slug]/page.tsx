import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleCard } from "@/components/article/article-card";
import { CategoryGrid } from "@/components/article/category-grid";
import { Newsletter } from "@/components/home/newsletter";
import {
  allPosts,
  categoryName,
  getLiveCategory,
  getPostsByCategory,
  summarize,
} from "@/lib/content";
import { LIVE_CATEGORIES, SITE_URL, type LiveCategorySlug } from "@/data/site";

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
  const title = `${cat.nameFr} — Eklipse Magazine`;
  return {
    title,
    description: cat.introFr,
    alternates: { canonical: `${SITE_URL}/category/${slug}/` },
    openGraph: { title, description: cat.introFr, url: `${SITE_URL}/category/${slug}/` },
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
  const posts = getPostsByCategory(allPosts, slug as LiveCategorySlug);
  const [lead, ...rest] = posts;
  const count = posts.length;

  return (
    <>
      <div className="mx-auto max-w-7xl px-6 pt-12 lg:px-10 lg:pt-16">
        {/* Hero band */}
        <header className="border-b border-hairline pb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">
            Rubrique — {count} articles
          </p>
          <h1 className="mt-4 font-serif text-5xl leading-none font-bold text-ink lg:text-7xl">
            {categoryName(cat, "fr")}
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">
            {cat.introFr}
          </p>
        </header>

        {/* Lead story large */}
        {lead && (
          <div className="mt-10">
            <ArticleCard post={summarize(lead)} imageRatio="16/10" />
          </div>
        )}

        {/* Uniform 3-col grid, Load More 9 at a time */}
        <CategoryGrid posts={rest.map(summarize)} />
      </div>
      <div className="mt-20">
        <Newsletter />
      </div>
    </>
  );
}
