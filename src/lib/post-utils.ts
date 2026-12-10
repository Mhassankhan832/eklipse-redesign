// Pure post helpers — NO content/*.json imports, so client components
// (ArticleCard, Hero, Bento) can use them without bundling 56 articles.
import { IMAGE_MAP } from "./image-map";
import { REMOTE_IMAGE_MAP } from "./image-map-remote";
import type { LiveCategorySlug } from "../data/site";
import { LIVE_CATEGORIES, SITE_URL } from "../data/site";

export interface ApiCategory {
  id: number;
  name: string;
  slug: string;
}

export interface FeaturedImage {
  source_url: string;
  alt: string;
  width: number;
  height: number;
  full_url: string;
  full_width: number;
  full_height: number;
}

/** Slim post shape for cards / client components — no article body. */
export interface PostSummary {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  categories: ApiCategory[];
  featuredImage: FeaturedImage | null;
  author: string;
}

export function summarize(p: {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  categories: ApiCategory[];
  featuredImage: FeaturedImage | null;
  author: string;
}): PostSummary {
  // Image URLs are deliberately blanked here: the live URLs come from the
  // image map (imageFor), never from posts.json — the Waldorf featuredImage
  // still carries the old pool-file URL (20453463), which must never reach
  // rendered HTML or the client bundle. Dimensions + alt are kept for
  // next/image sizing and alt fallbacks.
  const featuredImage = p.featuredImage
    ? { ...p.featuredImage, source_url: "", full_url: "" }
    : null;
  return {
    slug: p.slug,
    title: p.title,
    excerpt: p.excerpt,
    date: p.date,
    categories: p.categories,
    featuredImage,
    author: p.author,
  };
}

/**
 * Featured image for a post. Local public/images/ file by default;
 * when NEXT_PUBLIC_IMAGE_MODE=remote (deploy without binary assets in
 * the repo) the same file is served from the live site's media library
 * (Waldorf: the Pexels tower photo, never the old pool file).
 */
export function getImageMap(): Record<string, { image: string; full: string }> {
  return process.env.NEXT_PUBLIC_IMAGE_MODE === "remote"
    ? REMOTE_IMAGE_MAP
    : IMAGE_MAP;
}

export function imageFor(slug: string, full = false): string {
  const entry = getImageMap()[slug];
  if (!entry) return `/images/${slug}.jpeg`;
  return full ? entry.full : entry.image;
}

/** Absolute image URL for JSON-LD / Open Graph (SITE_URL-prefixed locally). */
export function absoluteImageUrl(slug: string, full = false): string {
  const u = imageFor(slug, full);
  return u.startsWith("http") ? u : `${SITE_URL}${u}`;
}

/** Strip tags and decode the common entities found in the WordPress export. */
export function plainText(html: string): string {
  let t = html.replace(/<script[\s\S]*?<\/script>/gi, " ");
  t = t.replace(/<style[\s\S]*?<\/style>/gi, " ");
  t = t.replace(/<[^>]+>/g, " ");
  t = t
    .replace(/&#8217;|&rsquo;/g, "'")
    .replace(/&#8216;|&lsquo;/g, "'")
    .replace(/&#8220;|&ldquo;/g, "\u201c")
    .replace(/&#8221;|&rdquo;/g, "\u201d")
    .replace(/&#8211;|&ndash;/g, "\u2013")
    .replace(/&#8212;|&mdash;/g, "\u2014")
    .replace(/&hellip;/g, "\u2026")
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'");
  return t.replace(/\s+/g, " ").trim();
}

export function excerptText(
  post: { excerpt: string; content?: string },
  maxWords = 32,
): string {
  const text = plainText(post.excerpt || post.content || "");
  const words = text.split(" ").filter(Boolean);
  if (words.length <= maxWords) return text;
  return words.slice(0, maxWords).join(" ") + "\u2026";
}

export function formatDate(dateIso: string, lang: "en" | "fr"): string {
  const d = new Date(dateIso);
  return new Intl.DateTimeFormat(lang === "fr" ? "fr-FR" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d);
}

export function stripTitleTags(title: string): string {
  return plainText(title);
}

const API_TO_LIVE: Record<string, LiveCategorySlug> = {
  beauty: "beaute",
  beaute: "beaute",
  cooking: "gastronomie",
  food: "gastronomie",
  gastronomie: "gastronomie",
  lifestyle: "lifestyle",
  traveling: "lifestyle",
  voyage: "lifestyle",
  culture: "lifestyle",
  motherhood: "lifestyle",
  fashion: "in-out",
  "fashion-week": "in-out",
  mode: "in-out",
  "in-out": "in-out",
  popular: "lifestyle",
  uncategorized: "lifestyle",
};

const FEATURED_LIVE: Record<string, LiveCategorySlug> = {
  "bacha-coffee-galeries-lafayette": "gastronomie",
  "dior-fall-2027-trinity-college": "in-out",
  "sybil-connolly-dior-de-dublin": "in-out",
  "golden-globes-2027-nommes": "lifestyle",
  "dune-3-dernier-volet": "lifestyle",
  "our-habitas-ras-abrouq-qatar": "lifestyle",
  "waldorf-astoria-rabat": "lifestyle",
};

/** 16 → 4 live-category mapping. */
export function mapPostToLiveCategory(post: {
  slug: string;
  categories: ApiCategory[];
}): LiveCategorySlug {
  const override = FEATURED_LIVE[post.slug];
  if (override) return override;
  const ordered = [...post.categories].sort((a, b) =>
    a.slug === "popular" ? 1 : b.slug === "popular" ? -1 : 0,
  );
  for (const c of ordered) {
    const mapped = API_TO_LIVE[c.slug];
    if (mapped) return mapped;
  }
  return "lifestyle";
}

/** Live (French + English) category names for a post's mapped category.
 * Search haystacks must include these: the WP export's category names are
 * English ("Beauty"), so a French query like "beauté" would otherwise
 * match nothing. */
export function liveCategoryNames(post: {
  slug: string;
  categories: ApiCategory[];
}): string {
  const slug = mapPostToLiveCategory(post);
  const cat = LIVE_CATEGORIES.find((c) => c.slug === slug);
  return cat ? `${cat.nameFr} ${cat.nameEn}` : slug;
}

/** Accent-insensitive fold for search: "beauté" matches "beaute". */
export function fold(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}
