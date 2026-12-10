"use client";

import Image from "next/image";
import Link from "next/link";
import { BentoCard, BentoGrid } from "@/components/ui/bento-grid";
import { MagicCard } from "@/components/ui/magic-card";
import { BorderBeam } from "@/components/ui/border-beam";
import { useLang, useT } from "@/lib/lang";
import {
  excerptText,
  formatDate,
  imageFor,
  mapPostToLiveCategory,
  stripTitleTags,
  type PostSummary,
} from "@/lib/post-utils";
import { FEATURED_TITLE_EN } from "@/data/site";
import { categoryName, getLiveCategory } from "@/lib/content";
import { Reveal } from "@/components/ui/reveal";
import { BookOpen, Camera, Coffee, Crown, Globe, Leaf, Sparkles } from "lucide-react";

const ICONS = [Crown, Coffee, Globe, Leaf, Sparkles, Camera, BookOpen];

/**
 * Featured stories — Magic UI BentoGrid/BentoCard. The lead card carries the
 * single BorderBeam (teal #0D3D38 → #2A7F74) on its edge; the eighth cell is
 * a text-only "explore" card wrapped in a MagicCard (teal-tinted spotlight,
 * gradient mode) so the spotlight is actually visible.
 */
export function FeaturedBento({ posts }: { posts: PostSummary[] }) {
  const lang = useLang();
  const t = useT();
  const [lead, ...rest] = posts;

  const cardBg = (p: PostSummary) => (
    <div className="absolute inset-x-0 top-0 h-[40%]">
      <Image
        src={imageFor(p.slug)}
        alt=""
        fill
        sizes="(max-width: 768px) 100vw, 50vw"
        className="object-cover"
      />
    </div>
  );

  const cardTitle = (p: PostSummary) =>
    lang === "en" ? (FEATURED_TITLE_EN[p.slug] ?? stripTitleTags(p.title)) : stripTitleTags(p.title);

  return (
    <section className="mx-auto max-w-7xl px-6 py-20 lg:px-10 lg:py-24">
      <Reveal>
        <div className="flex items-end justify-between gap-6 border-b border-hairline pb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">
              01 — {t("featured")}
            </p>
            <h2 className="mt-2 font-serif text-3xl leading-tight font-bold text-ink lg:text-4xl">
              {lang === "fr" ? "Les histoires à la une" : "The featured stories"}
            </h2>
          </div>
          <p className="hidden text-sm text-muted md:block">
            {posts.length} {lang === "fr" ? "grands récits" : "feature stories"}
          </p>
        </div>
      </Reveal>

      <Reveal delay={0.1} className="mt-8">
        <BentoGrid className="grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {/* Lead card — the one BorderBeam. overflow-hidden on the wrapper
              clips the beam to the card edge (it otherwise spills 21px past
              the viewport at tablet widths as it travels). */}
          <div className="relative overflow-hidden md:col-span-2">
            <BentoCard
              name={cardTitle(lead)}
              className="relative h-full min-h-[22rem]"
              background={cardBg(lead)}
              Icon={ICONS[0]}
              description={excerptText(lead, 20)}
              href={`/${lead.slug}/`}
              cta={t("readArticle")}
            />
            <BorderBeam
              size={90}
              duration={7}
              colorFrom="#0D3D38"
              colorTo="#2A7F74"
              className="pointer-events-none"
            />
            <p className="absolute top-4 left-4 z-10 bg-paper/90 px-2.5 py-1 text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-accent">
              {(() => {
                const cat = getLiveCategory(mapPostToLiveCategory(lead));
                return cat ? categoryName(cat, lang) : "";
              })()}
              {" — "}
              {formatDate(lead.date, lang)}
            </p>
          </div>

          {rest.map((p, i) => (
            <BentoCard
              key={p.slug}
              name={cardTitle(p)}
              className="min-h-[22rem] md:col-span-1 lg:col-span-1"
              background={cardBg(p)}
              Icon={ICONS[(i + 1) % ICONS.length]}
              description={excerptText(p, 16)}
              href={`/${p.slug}/`}
              cta={t("readArticle")}
            />
          ))}

          {/* Explore card — MagicCard teal spotlight, text only */}
          <MagicCard
            gradientSize={220}
            gradientColor="rgba(13,61,56,0.12)"
            gradientFrom="#E0F8F3"
            gradientTo="#83CDC1"
            gradientOpacity={0.9}
            className="min-h-[22rem]"
          >
            <Link
              href="/category/lifestyle/"
              className="group flex h-full min-h-[22rem] flex-col justify-between p-6"
            >
              <span className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">
                56 {t("articlesCount")}
              </span>
              <span>
                <span className="block font-serif text-2xl leading-snug font-bold text-ink">
                  {lang === "fr"
                    ? "Explorer toutes les rubriques du magazine"
                    : "Explore every section of the magazine"}
                </span>
                <span className="mt-3 flex items-center gap-2 text-sm font-semibold text-accent">
                  {t("allArticles")}
                  <span aria-hidden="true">→</span>
                </span>
              </span>
            </Link>
          </MagicCard>
        </BentoGrid>
      </Reveal>

    </section>
  );
}
