"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { TextAnimate } from "@/components/ui/text-animate";
import { Ripple } from "@/components/ui/ripple";
import { InteractiveHoverButton } from "@/components/ui/interactive-hover-button";
import { useReducedMotion } from "@/lib/motion";
import { useLang, useT } from "@/lib/lang";
import { altFor } from "@/lib/alt-overrides";
import {
  excerptText,
  formatDate,
  imageFor,
  stripTitleTags,
  type PostSummary,
} from "@/lib/post-utils";
import { FEATURED_TITLE_EN } from "@/data/site";

gsap.registerPlugin(ScrollTrigger);

/**
 * Cover-story hero — light background, one dominant story. Kinetic serif
 * headline (Magic UI TextAnimate, word by word), GSAP parallax on the image
 * (transform only), faint Ripple behind the kicker badge. Under reduced
 * motion: static headline, no parallax (Tier 1).
 */
export function Hero({
  hero,
  rail,
}: {
  hero: PostSummary;
  rail: PostSummary[];
}) {
  const reduced = useReducedMotion();
  const lang = useLang();
  const t = useT();
  const imgWrapRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    if (reduced || !imgWrapRef.current || !imgRef.current) return;
    gsap.fromTo(
      imgRef.current,
      { scale: 1.06 },
      { scale: 1, duration: 1.2, ease: "power2.out" },
    );
    gsap.to(imgRef.current, {
      yPercent: 6,
      ease: "none",
      scrollTrigger: {
        trigger: imgWrapRef.current,
        start: "top bottom",
        end: "bottom top",
        scrub: true,
      },
    });
  }, [reduced]);

  const titleFr = stripTitleTags(hero.title);
  const title = lang === "en" ? (FEATURED_TITLE_EN[hero.slug] ?? titleFr) : titleFr;
  const img = imageFor(hero.slug, true);
  const alt = altFor(hero.slug, hero.featuredImage?.alt ?? title);

  return (
    <section className="mx-auto max-w-7xl px-6 pt-10 lg:px-10 lg:pt-14">
      <div className="grid gap-10 lg:grid-cols-[1fr_300px] lg:gap-14">
        <div>
          <div className="relative flex items-center gap-4">
            <span className="relative flex h-8 w-8 items-center justify-center">
              <Ripple
                mainCircleSize={20}
                mainCircleOpacity={0.18}
                numCircles={3}
                className="opacity-60 [mask-image:linear-gradient(to_bottom,white,transparent)]"
              />
              <span className="relative h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
            </span>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">
              {t("heroKicker")}
            </p>
            <span className="hidden text-xs text-muted sm:inline">
              {formatDate(hero.date, lang)}
            </span>
          </div>

          {reduced ? (
            <h1 className="mt-5 font-serif text-[clamp(2.75rem,6vw,4.75rem)] leading-[1.05] font-bold text-ink">
              {title}
            </h1>
          ) : (
            <TextAnimate
              as="h1"
              by="word"
              animation="blurInUp"
              duration={0.5}
              className="mt-5 font-serif text-[clamp(2.75rem,6vw,4.75rem)] leading-[1.05] font-bold text-ink"
            >
              {title}
            </TextAnimate>
          )}

          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">
            {excerptText(hero, 40)}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-6">
            <Link href={`/${hero.slug}/`} aria-label={t("heroCta")}>
              <InteractiveHoverButton className="border-accent bg-accent text-white hover:bg-accent-strong">
                {t("heroCta")}
              </InteractiveHoverButton>
            </Link>
            <Link
              href="/category/in-out/"
              className="link-sweep text-sm font-semibold text-ink"
            >
              {t("allArticles")} →
            </Link>
          </div>
        </div>

        {/* Right rail — "À la une" numbered mini-list */}
        <aside className="border-t border-hairline pt-6 lg:border-t-0 lg:border-l lg:pl-8 lg:pt-1">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">
            {t("featured")}
          </p>
          <ol className="mt-4">
            {rail.map((p, i) => (
              <li key={p.slug} className="border-b border-hairline py-4 first:pt-0 last:border-b-0">
                <Link href={`/${p.slug}/`} className="group flex gap-4">
                  <span className="font-serif text-2xl font-bold text-teal-7">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span>
                    <span className="link-sweep block font-serif text-[1.05rem] leading-snug font-bold text-ink">
                      {lang === "en"
                        ? (FEATURED_TITLE_EN[p.slug] ?? stripTitleTags(p.title))
                        : stripTitleTags(p.title)}
                    </span>
                    <span className="mt-1 block text-xs text-muted">
                      {formatDate(p.date, lang)}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </aside>
      </div>

      {/* Hero image, 16:10, caption band below it */}
      <div ref={imgWrapRef} className="mt-10 overflow-hidden lg:mt-12">
        <div ref={imgRef} className="will-change-transform">
          <Link href={`/${hero.slug}/`} aria-label={title}>
            <Image
              src={img}
              alt={alt}
              width={hero.featuredImage?.full_width ?? 1600}
              height={hero.featuredImage?.full_height ?? 1067}
              priority
              sizes="(max-width: 1280px) 100vw, 1280px"
              className="aspect-[16/10] w-full object-cover"
            />
          </Link>
        </div>
      </div>
      <p className="mt-3 border-b border-hairline pb-6 text-xs text-muted">{alt}</p>
      <p className="flex items-center justify-center gap-2 py-6 text-[0.7rem] font-semibold uppercase tracking-[0.3em] text-muted">
        {t("heroScroll")}
        <span aria-hidden="true">↓</span>
      </p>
    </section>
  );
}
