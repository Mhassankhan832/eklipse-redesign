import type { MetadataRoute } from "next";
import { allPosts } from "@/lib/content";
import { LIVE_CATEGORIES, SITE_URL, STATIC_PAGES } from "@/data/site";

/** Sitemap — home + 4 categories + search + 5 static pages + 56 articles.
 * NO /blog/ entry: the blog route is deleted entirely. */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: "daily", priority: 1 },
    ...LIVE_CATEGORIES.map((c) => ({
      url: `${SITE_URL}/category/${c.slug}/`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    {
      url: `${SITE_URL}/search/`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.3,
    },
    ...STATIC_PAGES.map((p) => ({
      url: `${SITE_URL}/${p.slug}/`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
    ...allPosts.map((p) => ({
      url: `${SITE_URL}/${p.slug}/`,
      lastModified: new Date(p.modified || p.date),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
  return entries;
}
