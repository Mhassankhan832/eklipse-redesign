import type { MetadataRoute } from "next";
import { allPosts } from "@/lib/content";
import { LIVE_CATEGORIES, SITE_URL } from "@/data/site";

const STATIC = [
  "",
  "blog/",
  "search/",
  "about/",
  "collaborations/",
  "contact/",
  "privacy-policy/",
  "authors/",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const urls: MetadataRoute.Sitemap = STATIC.map((p) => ({
    url: `${SITE_URL}/${p}`,
    lastModified: now,
    changeFrequency: p === "" ? "daily" : "weekly",
    priority: p === "" ? 1 : 0.7,
  }));
  for (const c of LIVE_CATEGORIES) {
    urls.push({
      url: `${SITE_URL}/category/${c.slug}/`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    });
  }
  for (const post of allPosts) {
    urls.push({
      url: `${SITE_URL}/${post.slug}/`,
      lastModified: new Date(post.modified),
      changeFrequency: "monthly",
      priority: 0.6,
    });
  }
  return urls;
}
