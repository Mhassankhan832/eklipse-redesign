import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  absoluteImageUrl,
  allPosts,
  excerptText,
  extractHeadings,
  formatDate,
  getAllSlugs,
  getPostBySlug,
  getPrevNext,
  getRelated,
  imageFor,
  mapPostToLiveCategory,
  plainText,
  readingTime,
  sanitizeContent,
  stripTitleTags,
} from "@/lib/content";
import { logoAbsoluteUrl } from "@/lib/assets";
import { AUTHOR_NAME, SITE_URL } from "@/data/site";
import ArticleBody from "@/components/article/article-body";
import ProgressBar from "@/components/article/progress-bar";
import Toc from "@/components/article/toc";
import ArticleCard from "@/components/article/article-card";

export function generateStaticParams() {
  return getAllSlugs().map((slug) => ({ slug }));
}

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

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) notFound();

  const title = stripTitleTags(post.title);
  const headings = extractHeadings(sanitizeContent(post.content));
  const related = getRelated(post, allPosts, 3);
  const { prev, next } = getPrevNext(post, allPosts);
  const liveCat = mapPostToLiveCategory(post);
  const img = post.featuredImage;
  const coverAlt = img?.alt || title;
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
        name: liveCat,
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
        {/* Header */}
        <header className="mx-auto max-w-4xl text-center">
          <p className="text-xs font-semibold tracking-[0.25em] text-oxblood uppercase">
            <Link href={`/category/${liveCat}/`} className="hover:underline">
              {liveCat === "in-out" ? "In&Out" : liveCat === "beaute" ? "Beauté" : liveCat === "gastronomie" ? "Gastronomie" : "Lifestyle"}
            </Link>
            {" — "}
            {formatDate(post.date, "fr")}
          </p>
          <h1 className="font-display mt-4 text-3xl leading-tight font-black sm:text-5xl">
            {title}
          </h1>
          {plainText(post.excerpt) && (
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-smoke sm:text-lg">
              {plainText(post.excerpt)}
            </p>
          )}
          <p className="mt-6 text-sm text-smoke">
            Par <span className="font-semibold text-ink">{AUTHOR_NAME}</span> ·{" "}
            {readingTime(post)} min de lecture
          </p>
        </header>

        {/* Cover — full quality, explicit dimensions, no layout shift */}
        <figure className="mt-10">
          <div className="relative overflow-hidden border border-ink/10">
            <Image
              src={imageFor(post.slug, true)}
              alt={coverAlt}
              width={img?.full_width ?? img?.width ?? 1200}
              height={img?.full_height ?? img?.height ?? 800}
              sizes="(max-width: 1024px) 100vw, 80vw"
              priority
              className="h-auto w-full object-cover"
            />
          </div>
          <figcaption className="mt-3 text-center text-sm text-smoke">
            {coverAlt}
          </figcaption>
        </figure>

        {/* Body: TOC rail (desktop, only when headings exist) + body.
            No TOC column when there are no headings — the body is never squeezed. */}
        <div className="mt-14">
          {headings.length > 0 ? (
            <div className="grid gap-10 lg:grid-cols-12">
              <div className="lg:col-span-3">
                <Toc headings={headings} />
              </div>
              <div className="lg:col-span-8">
                <ArticleBody post={post} />
              </div>
            </div>
          ) : (
            <ArticleBody post={post} />
          )}
        </div>

        {/* Related */}
        <section aria-label="À lire aussi" className="mt-24 border-t border-ink pt-12">
          <h2 className="font-display text-2xl font-bold sm:text-3xl">À lire aussi</h2>
          <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p, i) => (
              <ArticleCard key={p.slug} post={p} lang="fr" index={i} />
            ))}
          </div>
        </section>

        {/* Prev / next */}
        <nav aria-label="Navigation entre articles" className="mt-16 grid gap-px border border-ink/15 bg-ink/15 sm:grid-cols-2">
          {prev ? (
            <Link href={`/${prev.slug}/`} className="group bg-paper p-6 hover:bg-mist">
              <p className="text-xs font-semibold tracking-[0.25em] text-oxblood uppercase">
                ← Article précédent
              </p>
              <p className="font-display mt-2 text-lg leading-snug font-bold group-hover:text-oxblood">
                {stripTitleTags(prev.title)}
              </p>
            </Link>
          ) : (
            <span className="bg-paper p-6" />
          )}
          {next ? (
            <Link href={`/${next.slug}/`} className="group bg-paper p-6 text-right hover:bg-mist">
              <p className="text-xs font-semibold tracking-[0.25em] text-oxblood uppercase">
                Article suivant →
              </p>
              <p className="font-display mt-2 text-lg leading-snug font-bold group-hover:text-oxblood">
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
