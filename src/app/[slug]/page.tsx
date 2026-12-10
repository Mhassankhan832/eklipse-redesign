import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProgressBar } from "@/components/article/progress-bar";
import { ArticleBody } from "@/components/article/article-body";
import { ArticleCard } from "@/components/article/article-card";
import { Newsletter } from "@/components/home/newsletter";
import {
  absoluteImageUrl,
  allPosts,
  categoryName,
  excerptText,
  extractPullQuote,
  formatDate,
  getAllSlugs,
  getLiveCategory,
  getPostBySlug,
  getPrevNext,
  getRelated,
  mapPostToLiveCategory,
  readingTime,
  sanitizeContent,
  stripTitleTags,
  summarize,
} from "@/lib/content";
import { altFor } from "@/lib/alt-overrides";
import { imageFor } from "@/lib/post-utils";
import { AUTHOR_NAME, SITE_URL } from "@/data/site";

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
    alternates: { canonical: `${SITE_URL}/${slug}/` },
    openGraph: {
      type: "article",
      title,
      description,
      url: `${SITE_URL}/${slug}/`,
      publishedTime: post.date,
      modifiedTime: post.modified,
      authors: [AUTHOR_NAME],
      images: [
        {
          url: absoluteImageUrl(slug, true),
          width: post.featuredImage?.full_width ?? 1600,
          height: post.featuredImage?.full_height ?? 1067,
          alt: altFor(slug, post.featuredImage?.alt),
        },
      ],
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
  const live = mapPostToLiveCategory(post);
  const cat = getLiveCategory(live);
  const { quote, html } = extractPullQuote(sanitizeContent(post.content));
  const related = getRelated(post, allPosts, 3).map(summarize);
  const { prev, next } = getPrevNext(post, allPosts);
  const minutes = readingTime(post);
  const img = imageFor(slug, true);
  const alt = altFor(slug, post.featuredImage?.alt ?? title);
  const imgW = post.featuredImage?.full_width ?? 1600;
  const imgH = post.featuredImage?.full_height ?? 1067;

  const articleLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description: excerptText(post, 30),
    image: absoluteImageUrl(slug, true),
    datePublished: post.date,
    dateModified: post.modified,
    author: { "@type": "Person", name: AUTHOR_NAME },
    publisher: {
      "@type": "Organization",
      name: "Eklipse Magazine",
      url: SITE_URL,
    },
    mainEntityOfPage: `${SITE_URL}/${slug}/`,
    inLanguage: "fr",
  };
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Accueil", item: `${SITE_URL}/` },
      {
        "@type": "ListItem",
        position: 2,
        name: cat ? cat.nameFr : live,
        item: `${SITE_URL}/category/${live}/`,
      },
      { "@type": "ListItem", position: 3, name: title, item: `${SITE_URL}/${slug}/` },
    ],
  };

  return (
    <>
      <ProgressBar />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />

      <article className="mx-auto max-w-7xl px-6 pt-12 lg:px-10 lg:pt-16">
        {/* Kicker → H1 → lede → byline */}
        <header className="mx-auto max-w-[68ch] text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">
            {cat ? cat.nameFr : live}
            <span className="mx-2 font-normal normal-case tracking-normal text-muted">—</span>
            <span className="font-normal normal-case tracking-normal text-muted">
              {formatDate(post.date, "fr")}
            </span>
          </p>
          <h1 className="mt-5 font-serif text-4xl leading-[1.1] font-bold text-ink lg:text-5xl">
            {title}
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-muted">{excerptText(post, 40)}</p>
          <p className="mt-6 text-sm text-muted">
            {AUTHOR_NAME} · {minutes} min de lecture
          </p>
        </header>

        <div className="mt-12 border-t border-hairline pt-12">
          <ArticleBody html={html} pullQuote={quote} />
        </div>

        {/* Featured image FULL-WIDTH BELOW the body */}
        <figure className="mt-14">
          <Image
            src={img}
            alt={alt}
            width={imgW}
            height={imgH}
            sizes="(max-width: 1280px) 100vw, 1280px"
            className="w-full object-cover"
          />
          <figcaption className="mt-3 text-xs text-muted">{alt}</figcaption>
        </figure>

        {/* Related */}
        <section className="mt-20 border-t border-hairline pt-12">
          <h2 className="font-serif text-2xl font-bold text-ink lg:text-3xl">À lire aussi</h2>
          <div className="mt-8 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => (
              <ArticleCard key={p.slug} post={p} />
            ))}
          </div>
        </section>

        {/* Prev / next */}
        <nav
          aria-label="Articles précédent et suivant"
          className="mt-16 grid gap-px border border-hairline bg-hairline sm:grid-cols-2"
        >
          {prev ? (
            <Link href={`/${prev.slug}/`} className="group bg-paper p-6">
              <span className="block text-xs font-semibold uppercase tracking-[0.2em] text-muted">
                Article précédent
              </span>
              <span className="link-sweep mt-2 block font-serif text-xl leading-snug font-bold text-ink">
                {stripTitleTags(prev.title)}
              </span>
            </Link>
          ) : (
            <span className="bg-paper p-6" />
          )}
          {next ? (
            <Link href={`/${next.slug}/`} className="group bg-paper p-6 text-right">
              <span className="block text-xs font-semibold uppercase tracking-[0.2em] text-muted">
                Article suivant
              </span>
              <span className="link-sweep mt-2 block font-serif text-xl leading-snug font-bold text-ink">
                {stripTitleTags(next.title)}
              </span>
            </Link>
          ) : (
            <span className="bg-paper p-6" />
          )}
        </nav>
      </article>

      <div className="mt-20">
        <Newsletter />
      </div>
    </>
  );
}
