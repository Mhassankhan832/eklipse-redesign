import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  absoluteImageUrl,
  allPosts,
  excerptText,
  formatDate,
  getAllSlugs,
  getPostBySlug,
  getPrevNext,
  getRelated,
  imageFor,
  mapPostToLiveCategory,
  plainText,
  readingTime,
  stripTitleTags,
} from "@/lib/content";
import { logoAbsoluteUrl } from "@/lib/assets";
import { altFor } from "@/lib/alt-overrides";
import { AUTHOR_NAME, SITE_URL } from "@/data/site";
import ArticleBody from "@/components/article/article-body";
import ProgressBar from "@/components/article/progress-bar";
import ArticleCard from "@/components/article/article-card";

export function generateStaticParams() {
  return getAllSlugs().map((slug) => ({ slug }));
}

// Unknown slugs (incl. the deleted /blog) must answer a real HTTP 404,
// not the 200 shell that cacheComponents serves for dynamic params.
export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) return {};
  const title = stripTitleTags(post.title);
  const description = excerptText(post, 30);
  return {
    title,
    description,
    alternates: { canonical: `${SITE_URL}/${post.slug}/` },
    openGraph: {
      type: "article",
      title,
      description,
      url: `${SITE_URL}/${post.slug}/`,
      images: [{ url: imageFor(post.slug, true), width: 1200, height: 800, alt: title }],
      authors: [AUTHOR_NAME],
      publishedTime: post.date,
      modifiedTime: post.modified,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageFor(post.slug, true)],
    },
  };
}

// v3 article page — readability first, in this exact order:
// title → meta → summary → body (centred ~68ch) → featured image
// FULL-WIDTH BELOW the body → related → prev/next.
// NO big image on the left, NO sticky side column, NO sticky TOC.
export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) notFound();

  const title = stripTitleTags(post.title);
  const related = getRelated(post, allPosts, 3);
  const { prev, next } = getPrevNext(post, allPosts);
  const liveCat = mapPostToLiveCategory(post);
  const img = post.featuredImage;
  // Waldorf alt is overridden in code (posts.json untouched).
  const coverAlt = altFor(post.slug, img?.alt || title);
  const catLabel =
    liveCat === "in-out"
      ? "In&Out"
      : liveCat === "beaute"
        ? "Beauté"
        : liveCat === "gastronomie"
          ? "Gastronomie"
          : "Lifestyle";
  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description: excerptText(post, 30),
    image: absoluteImageUrl(post.slug, true),
    author: { "@type": "Person", name: AUTHOR_NAME },
    publisher: {
      "@type": "Organization",
      name: "Eklipse Magazine",
      logo: { "@type": "ImageObject", url: logoAbsoluteUrl(SITE_URL) },
    },
    datePublished: post.date,
    dateModified: post.modified,
    mainEntityOfPage: SITE_URL + `/${post.slug}/`,
    inLanguage: "fr",
  };
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Accueil", item: SITE_URL + "/" },
      {
        "@type": "ListItem",
        position: 2,
        name: catLabel,
        item: SITE_URL + `/category/${liveCat}/`,
      },
      { "@type": "ListItem", position: 3, name: title, item: SITE_URL + `/${post.slug}/` },
    ],
  };

  return (
    <>
      <ProgressBar />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <article className="mx-auto max-w-7xl px-6 pt-14 lg:px-10 lg:pt-20">
        {/* Header: kicker → title → summary → byline */}
        <header className="mx-auto max-w-4xl text-center">
          <p className="text-xs font-semibold tracking-[0.25em] text-accent uppercase">
            <Link href={`/category/${liveCat}/`} className="hover:underline">
              {catLabel}
            </Link>
            {" — "}
            {formatDate(post.date, "fr")}
          </p>
          <h1 className="font-display mt-4 text-3xl leading-tight font-bold text-ink sm:text-5xl">
            {title}
          </h1>
          {plainText(post.excerpt) && (
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
              {plainText(post.excerpt)}
            </p>
          )}
          <p className="mt-6 text-sm text-muted">
            Par <span className="font-semibold text-ink">{AUTHOR_NAME}</span> ·{" "}
            {readingTime(post)} min de lecture
          </p>
        </header>

        {/* Body — centred ~68ch, no side columns */}
        <div className="mt-14">
          <ArticleBody post={post} />
        </div>

        {/* Featured image — FULL-WIDTH BELOW the body (v3 order) */}
        <figure className="mt-16">
          <div className="relative overflow-hidden border border-hairline">
            <Image
              src={imageFor(post.slug, true)}
              alt={coverAlt}
              width={img?.full_width ?? img?.width ?? 1200}
              height={img?.full_height ?? img?.height ?? 800}
              sizes="(max-width: 1024px) 100vw, 80vw"
              className="h-auto w-full object-cover"
            />
          </div>
          <figcaption className="mt-3 text-center text-sm text-muted">
            {coverAlt}
          </figcaption>
        </figure>

        {/* Related */}
        <section aria-label="À lire aussi" className="mt-24 border-t border-hairline pt-12">
          <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">À lire aussi</h2>
          <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p, i) => (
              <ArticleCard key={p.slug} post={p} lang="fr" index={i} />
            ))}
          </div>
        </section>

        {/* Prev / next */}
        <nav aria-label="Navigation entre articles" className="mt-16 grid gap-px border border-hairline bg-hairline sm:grid-cols-2">
          {prev ? (
            <Link href={`/${prev.slug}/`} className="group bg-paper p-6 hover:bg-surface">
              <p className="text-xs font-semibold tracking-[0.25em] text-accent uppercase">
                ← Article précédent
              </p>
              <p className="font-display mt-2 text-lg leading-snug font-bold group-hover:text-accent">
                {stripTitleTags(prev.title)}
              </p>
            </Link>
          ) : (
            <span className="bg-paper p-6" />
          )}
          {next ? (
            <Link href={`/${next.slug}/`} className="group bg-paper p-6 text-right hover:bg-surface">
              <p className="text-xs font-semibold tracking-[0.25em] text-accent uppercase">
                Article suivant →
              </p>
              <p className="font-display mt-2 text-lg leading-snug font-bold group-hover:text-accent">
                {stripTitleTags(next.title)}
              </p>
            </Link>
          ) : (
            <span className="bg-paper p-6" />
          )}
        </nav>
      </article>
    </>
  );
}
