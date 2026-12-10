// Typed content pipeline: content/*.json typed once here; layouts consume
// these helpers only. Pure helpers (plainText, imageFor,
// mapPostToLiveCategory, …) live in post-utils.ts so client components can
// use them without bundling the JSON.
import postsData from "../../content/posts.json";
import pagesData from "../../content/pages.json";
import { FEATURED_POSTS } from "../data/featured";
import { LIVE_CATEGORIES, type LiveCategory, type LiveCategorySlug } from "../data/site";

export {
  absoluteImageUrl,
  excerptText,
  fold,
  formatDate,
  imageFor,
  mapPostToLiveCategory,
  plainText,
  stripTitleTags,
  summarize,
  type ApiCategory,
  type FeaturedImage,
  type PostSummary,
} from "./post-utils";
import {
  getImageMap,
  imageFor,
  mapPostToLiveCategory,
  plainText,
  summarize,
  type ApiCategory,
  type FeaturedImage,
  type PostSummary,
} from "./post-utils";
import { REMOTE_IMAGE_MAP } from "./image-map-remote";
import { altFor } from "./alt-overrides";

export interface Post {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  date: string;
  modified: string;
  categories: ApiCategory[];
  featuredImage: FeaturedImage | null;
  author: string;
  link: string;
}

export interface PageEntry {
  id: number;
  slug: string;
  title: string;
  content: string;
  excerpt: string;
  date: string;
  modified: string;
  link: string;
}

const rawPosts = postsData as unknown as Post[];
const rawPages = pagesData as unknown as PageEntry[];

/** All posts, newest first. */
export const allPosts: Post[] = [...rawPosts].sort(
  (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
);

export const allPages: PageEntry[] = rawPages;

export function getPostBySlug(slug: string): Post | undefined {
  return allPosts.find((p) => p.slug === slug);
}

export function getPageBySlug(slug: string): PageEntry | undefined {
  return allPages.find((p) => p.slug === slug);
}

export function getAllSlugs(): string[] {
  return allPosts.map((p) => p.slug);
}

/** Slim search index for the header modal — titles/excerpts/categories only,
 * so the client bundle never carries the 1.5 MB posts.json bodies.
 * Featured-image URLs are stripped too (the modal shows no images, and the
 * Waldorf featuredImage still carries the old pool-file URL in posts.json).
 * Full-text search stays on the /search/ page (server-rendered). */
export function getSearchIndex(): PostSummary[] {
  return allPosts.map((p) => ({ ...summarize(p), featuredImage: null }));
}

/** The 7 real client blogs, in editorial order (summary fields only).
 * Routed through summarize() so featuredImage URLs are blanked (see
 * post-utils.ts — the Waldorf pool URL must never reach the client). */
export function getFeatured(): PostSummary[] {
  return FEATURED_POSTS.map(summarize);
}

/** Words / 200 per minute, minimum 1 minute. */
export function readingTime(post: Post): number {
  const words = plainText(post.content).split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export function getLiveCategory(slug: string): LiveCategory | undefined {
  return LIVE_CATEGORIES.find((c) => c.slug === slug);
}

export function categoryName(cat: LiveCategory, lang: "en" | "fr"): string {
  return lang === "fr" ? cat.nameFr : cat.nameEn;
}

export function getPostsByCategory(
  all: Post[],
  slug: LiveCategorySlug,
): Post[] {
  return all.filter((p) => mapPostToLiveCategory(p) === slug);
}

export function getRelated(post: Post, all: Post[], max = 3): Post[] {
  const live = mapPostToLiveCategory(post);
  const same = all.filter(
    (p) => p.slug !== post.slug && mapPostToLiveCategory(p) === live,
  );
  const rest = all.filter(
    (p) => p.slug !== post.slug && mapPostToLiveCategory(p) !== live,
  );
  return [...same, ...rest].slice(0, max);
}

/** Previous / next article by publication date (allPosts is newest-first). */
export function getPrevNext(
  post: Post,
  all: Post[],
): { prev: Post | null; next: Post | null } {
  const i = all.findIndex((p) => p.slug === post.slug);
  if (i === -1) return { prev: null, next: null };
  return {
    prev: i > 0 ? all[i - 1] : null,
    next: i < all.length - 1 ? all[i + 1] : null,
  };
}

/**
 * Pull the first real <blockquote> out of the article HTML.
 * Returns the quote text and the HTML with blockquotes removed, so the
 * quote is shown once, as a styled pull quote, and never invented.
 */
export function extractPullQuote(html: string): {
  quote: string | null;
  html: string;
} {
  const m = html.match(/<blockquote[^>]*>([\s\S]*?)<\/blockquote>/i);
  if (!m) return { quote: null, html };
  const quote = plainText(m[1]);
  const cleaned = html.replace(
    /<blockquote[^>]*>[\s\S]*?<\/blockquote>/gi,
    "",
  );
  return { quote: quote || null, html: cleaned };
}

/**
 * Sanitise WordPress article HTML for rendering:
 * - drops script / style / iframe / form elements and event-handler attributes
 * - rewrites in-body <img> sources to the active image map's file when a
 *   file with the same basename exists there (local mode) — in remote mode
 *   the map already holds the live-site URL, so sources stay live
 * - forces lazy loading on in-body images
 */
export function sanitizeContent(html: string): string {
  let out = html.replace(/<script[\s\S]*?<\/script>/gi, "");
  out = out.replace(/<style[\s\S]*?<\/style>/gi, "");
  out = out.replace(/<iframe[\s\S]*?<\/iframe>/gi, "");
  out = out.replace(/<form[\s\S]*?<\/form>/gi, "");
  out = out.replace(/\s+on\w+="[^"]*"/gi, "");
  out = out.replace(/\s+on\w+='[^']*'/gi, "");
  out = out.replace(/href="javascript:[^"]*"/gi, 'href="#"');
  // Waldorf: the body HTML embeds the old Marrakesh-pool file (20453463.*).
  // Rewrite it to the tower image — the same replacement as the featured
  // image (RESEARCH-v3.md §2) — and fix its filename alt. posts.json is
  // untouched; this is a code-level rewrite of the rendered HTML.
  out = out.replace(/<img[^>]*20453463[^>]*>/gi, (tag) => {
    const tower = imageFor("waldorf-astoria-rabat", true);
    let replaced = tag.replace(/src="[^"]*"/i, `src="${tower}"`);
    replaced = replaced.replace(
      /alt="[^"]*"/i,
      `alt="${altFor("waldorf-astoria-rabat", "")}"`,
    );
    return replaced;
  });
  const localFiles = new Set(
    Object.values(getImageMap()).flatMap((e) => [e.image, e.full]),
  );
  // Remote featured-image basenames -> local files, so an in-body <img>
  // that repeats the post's featured photo (e.g. the Dior cover figure)
  // resolves locally instead of hotlinking the live site.
  const remoteBasenameToLocal = new Map<string, string>();
  for (const [slug, entry] of Object.entries(getImageMap())) {
    const remote = REMOTE_IMAGE_MAP[slug];
    if (!remote) continue;
    for (const u of [remote.image, remote.full]) {
      remoteBasenameToLocal.set(u.split("/").pop() ?? "", entry.full);
    }
  }
  out = out.replace(
    /<img([^>]*?)\ssrc="([^"]+)"([^>]*)>/gi,
    (_m, pre: string, src: string, post: string) => {
      const base = src.split("/").pop() ?? "";
      const byRemote = remoteBasenameToLocal.get(base);
      const local =
        byRemote ?? [...localFiles].find((f) => f.endsWith("/" + base));
      const newSrc = local ?? src;
      const attrs = `${pre} src="${newSrc}"${post}`;
      const withLazy = /loading=/.test(attrs)
        ? attrs
        : attrs.replace(/<img/, '<img loading="lazy"');
      return `<img${withLazy}>`;
    },
  );
  return out;
}

/** Plain paragraphs from an Elementor page blob (About / Collaborations / Privacy).
 * Block boundaries become "¶" tokens before plainText collapses whitespace,
 * so paragraph structure survives. "¶HEAD¶" = heading, "¶ITEM¶" = list item. */
export function pageParagraphs(html: string): string[] {
  const marked = html
    .replace(/<h[1-6][^>]*>/gi, " ¶HEAD¶ ")
    .replace(/<\/h[1-6]>/gi, " ¶ ")
    .replace(/<li[^>]*>/gi, " ¶ITEM¶ ")
    .replace(/<\/(li|p|div|section)>/gi, " ¶ ")
    .replace(/<(p|div|section)[^>]*>/gi, " ");
  const text = plainText(marked);
  return text
    .split("¶")
    .map((s) => s.trim())
    .filter(Boolean);
}
