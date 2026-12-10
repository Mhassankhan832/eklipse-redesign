import { Hero } from "@/components/hero/hero";
import { HeadlineTicker } from "@/components/home/ticker";
import { FeaturedBento } from "@/components/home/bento";
import { StatsRow } from "@/components/home/stats";
import { CategorySections } from "@/components/home/category-sections";
import { LatestStories } from "@/components/home/latest-stories";
import { Newsletter } from "@/components/home/newsletter";
import {
  allPosts,
  getFeatured,
  getPostBySlug,
  getPostsByCategory,
  summarize,
} from "@/lib/content";
import { HERO_SLUG, LIVE_CATEGORIES } from "@/data/site";

export default function Home() {
  const heroPost = getPostBySlug(HERO_SLUG);
  if (!heroPost) throw new Error(`Hero post missing: ${HERO_SLUG}`);
  const featured = getFeatured();
  const rail = featured.filter((p) => p.slug !== HERO_SLUG).slice(0, 3);
  const tickerPosts = allPosts.slice(0, 12).map(summarize);
  const bands = LIVE_CATEGORIES.map((cat) => ({
    cat,
    posts: getPostsByCategory(allPosts, cat.slug).slice(0, 3).map(summarize),
  }));
  const latest = allPosts.map(summarize);

  return (
    <>
      <Hero hero={summarize(heroPost)} rail={rail} />
      <HeadlineTicker posts={tickerPosts} />
      <FeaturedBento posts={featured} />
      <StatsRow />
      <CategorySections bands={bands} />
      <LatestStories posts={latest} />
      <Newsletter />
    </>
  );
}
