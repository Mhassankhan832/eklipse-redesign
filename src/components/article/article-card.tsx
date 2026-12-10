import Image from "next/image";
import Link from "next/link";
import { altFor } from "@/lib/alt-overrides";
import {
  excerptText,
  formatDate,
  imageFor,
  mapPostToLiveCategory,
  stripTitleTags,
  type PostSummary,
} from "@/lib/post-utils";
import { categoryName, getLiveCategory } from "@/lib/content";

/** One uniform editorial card. Meta order everywhere:
 * category — date / title / deck. */
export function ArticleCard({
  post,
  lang = "fr",
  priority = false,
  imageRatio = "3/2",
}: {
  post: PostSummary;
  lang?: "en" | "fr";
  priority?: boolean;
  imageRatio?: "3/2" | "16/10";
}) {
  const live = mapPostToLiveCategory(post);
  const cat = getLiveCategory(live);
  const title = stripTitleTags(post.title);
  const img = imageFor(post.slug);
  const alt = altFor(post.slug, post.featuredImage?.alt ?? title);
  const w = post.featuredImage?.width ?? 768;
  const h = post.featuredImage?.height ?? 512;
  return (
    <article className="group flex flex-col">
      <Link href={`/${post.slug}/`} className="block overflow-hidden" aria-label={title}>
        <Image
          src={img}
          alt={alt}
          width={w}
          height={h}
          priority={priority}
          sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
          className={`w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] ${
            imageRatio === "16/10" ? "aspect-[16/10]" : "aspect-[3/2]"
          }`}
        />
      </Link>
      <div className="flex flex-1 flex-col pt-4">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
          {cat ? categoryName(cat, lang) : live}
          <span className="mx-2 font-normal normal-case tracking-normal text-muted">—</span>
          <span className="font-normal normal-case tracking-normal text-muted">
            {formatDate(post.date, lang)}
          </span>
        </p>
        <h3 className="pt-2 font-serif text-xl leading-snug font-bold text-ink">
          <Link href={`/${post.slug}/`} className="link-sweep">
            {title}
          </Link>
        </h3>
        <p className="pt-2 text-[0.9375rem] leading-relaxed text-muted">
          {excerptText(post, 22)}
        </p>
      </div>
    </article>
  );
}
