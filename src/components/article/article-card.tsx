import Image from "next/image";
import Link from "next/link";
import {
  excerptText,
  formatDate,
  imageFor,
  mapPostToLiveCategory,
  stripTitleTags,
  type PostSummary,
} from "@/lib/post-utils";
import { FEATURED_TITLE_EN } from "@/data/site";
import { altFor } from "@/lib/alt-overrides";

export function categoryLabel(post: PostSummary, lang: "fr" | "en"): string {
  const slug = mapPostToLiveCategory(post);
  const names: Record<string, { fr: string; en: string }> = {
    beaute: { fr: "Beauté", en: "Beauty" },
    gastronomie: { fr: "Gastronomie", en: "Gourmet" },
    lifestyle: { fr: "Lifestyle", en: "Lifestyle" },
    "in-out": { fr: "In&Out", en: "In&Out" },
  };
  return names[slug][lang];
}

export function displayTitle(post: PostSummary, lang: "fr" | "en"): string {
  if (lang === "en") return FEATURED_TITLE_EN[post.slug] ?? stripTitleTags(post.title);
  return stripTitleTags(post.title);
}

export default function ArticleCard({
  post,
  lang,
  index = 0,
  large = false,
}: {
  post: PostSummary;
  lang: "fr" | "en";
  index?: number;
  large?: boolean;
}) {
  const img = post.featuredImage;
  return (
    <article className="group">
      <Link
        href={`/${post.slug}/`}
        className="block"
        aria-label={displayTitle(post, lang)}
      >
        <div
          className={`relative overflow-hidden border border-hairline ${
            large ? "aspect-[16/10]" : "aspect-[3/2]"
          }`}
        >
          <Image
            src={imageFor(post.slug)}
            alt={altFor(post.slug, img?.alt || displayTitle(post, lang))}
            width={img?.width ?? 768}
            height={img?.height ?? 512}
            sizes={large ? "(max-width: 1024px) 100vw, 66vw" : "(max-width: 768px) 100vw, 33vw"}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
        </div>
        <p className="mt-4 text-xs font-semibold tracking-[0.25em] text-accent uppercase">
          {categoryLabel(post, lang)} — {formatDate(post.date, lang)}
        </p>
        <h3
          className={`font-display mt-2 leading-tight font-bold group-hover:text-accent ${
            large ? "text-3xl sm:text-4xl" : "text-xl sm:text-2xl"
          }`}
        >
          <span className="mr-2 text-muted/60">{String(index + 1).padStart(2, "0")}</span>
          {displayTitle(post, lang)}
        </h3>
        {excerptText(post, large ? 28 : 20) ? (
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
            {excerptText(post, large ? 28 : 20)}
          </p>
        ) : null}
      </Link>
    </article>
  );
}
