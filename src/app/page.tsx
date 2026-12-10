import type { Metadata } from "next";
import Hero from "@/components/hero/hero";
import Marquee from "@/components/home/marquee";
import Beams from "@/components/home/beams";
import Bento from "@/components/home/bento";
import CategorySections from "@/components/home/category-sections";
import LatestStories from "@/components/home/latest-stories";
import Newsletter from "@/components/home/newsletter";
import { allPosts, getPostBySlug } from "@/lib/content";
import { summarize } from "@/lib/post-utils";
import { HERO_SLUG } from "@/data/site";

export const metadata: Metadata = {
  title: "Eklipse Magazine — Beauté, Gastronomie, Lifestyle, In&Out",
  description:
    "Eklipse Magazine — le magazine qui éclipse le reste. Défilés, adresses, hôtels et destinations, beauté et gastronomie.",
  alternates: { canonical: "https://eklipsemagazine.fr/" },
};

// v3 home — cover-story hero → ticker → beam → featured bento →
// ghost-word band (in Marquee) → 4 category bands → latest river → newsletter.
// Light, professional, grid-perfect. No blog, no black hero, no 3D.
export default function Home() {
  const heroPost = summarize(getPostBySlug(HERO_SLUG) ?? allPosts[0]);
  return (
    <>
      <Hero heroPost={heroPost} />
      <Marquee />
      <div className="pt-10">
        <Beams label="À la une" />
      </div>
      <Bento />
      <CategorySections />
      <LatestStories posts={allPosts.map(summarize)} />
      <Newsletter />
    </>
  );
}
