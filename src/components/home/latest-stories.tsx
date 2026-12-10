"use client";

import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { useLang, useT } from "@/lib/lang";
import { FEATURED_SLUGS, LIVE_CATEGORIES, type LiveCategorySlug } from "@/data/site";
import { mapPostToLiveCategory } from "@/lib/post-utils";
import ArticleCard from "@/components/article/article-card";
import Reveal from "@/components/ui/reveal";
import type { PostSummary } from "@/lib/content";

const PAGE = 8;

type Tab = "all" | LiveCategorySlug;

// Latest stories — newest first, featured 7 excluded (already in the bento).
// Motion layoutId tabs filter by category (shared-element pill); load-more
// reveals 8 at a time. No fake content: only real posts.
export default function LatestStories({ posts }: { posts: PostSummary[] }) {
  const t = useT();
  const lang = useLang();
  const [visible, setVisible] = useState(PAGE);
  const [tab, setTab] = useState<Tab>("all");

  const list = useMemo(
    () => posts.filter((p) => !(FEATURED_SLUGS as readonly string[]).includes(p.slug)),
    [posts],
  );
  const filtered = useMemo(
    () => (tab === "all" ? list : list.filter((p) => mapPostToLiveCategory(p) === tab)),
    [list, tab],
  );
  const shown = filtered.slice(0, visible);

  const tabs: { id: Tab; label: string }[] = [
    { id: "all", label: lang === "fr" ? "Toutes" : "All" },
    ...LIVE_CATEGORIES.map((c) => ({
      id: c.slug as Tab,
      label: lang === "fr" ? c.nameFr : c.nameEn,
    })),
  ];

  return (
    <section id="latest" aria-label={t("latest")} className="mx-auto max-w-7xl scroll-mt-24 px-6 py-20 lg:px-10 lg:py-32">
      <Reveal>
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-hairline pb-4">
          <h2 className="font-display text-3xl font-bold text-ink sm:text-4xl">{t("latest")}</h2>
          <span className="font-display text-4xl font-bold text-accent">02</span>
        </div>
      </Reveal>

      {/* Category tabs — Motion layoutId shared-element pill */}
      <div role="tablist" aria-label={t("categories")} className="mt-8 flex flex-wrap gap-2">
        {tabs.map((tb) => {
          const active = tab === tb.id;
          return (
            <button
              key={tb.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setTab(tb.id);
                setVisible(PAGE);
              }}
              className={`relative min-h-10 rounded-full px-4 text-xs font-semibold tracking-[0.15em] uppercase transition-colors ${
                active ? "text-white" : "text-muted hover:text-accent"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="latest-tab-pill"
                  transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-accent"
                />
              )}
              <span className="relative">{tb.label}</span>
            </button>
          );
        })}
      </div>

      {/* Numbered river — Highsnobiety flat-list rhythm, HYPEBEAST recency */}
      <ol className="mt-10">
        {shown.map((p, i) => (
          <li key={p.slug} className="border-b border-hairline py-6 first:pt-0">
            <div className="grid gap-6 sm:grid-cols-12 sm:items-start">
              <span className="font-display hidden text-3xl font-bold text-accent/40 sm:col-span-1 sm:block">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="sm:col-span-11">
                <ArticleCard post={p} lang={lang} index={i} />
              </div>
            </div>
          </li>
        ))}
      </ol>
      {shown.length === 0 && (
        <p className="mt-10 text-sm text-muted">
          {lang === "fr" ? "Aucun article dans cette rubrique." : "No stories in this section yet."}
        </p>
      )}
      {visible < filtered.length && (
        <div className="mt-12 text-center">
          <button
            type="button"
            onClick={() => setVisible((v) => v + PAGE)}
            className="min-h-12 border border-hairline bg-paper px-8 text-xs font-semibold tracking-[0.25em] uppercase transition-colors hover:border-accent hover:bg-accent hover:text-white"
          >
            {t("loadMore")} ({filtered.length - visible})
          </button>
        </div>
      )}
    </section>
  );
}
