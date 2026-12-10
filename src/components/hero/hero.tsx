"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { motion, useMotionValue, useSpring } from "motion/react";
import { ArrowDown, ArrowRight } from "lucide-react";
import { useLang, useT } from "@/lib/lang";
import { useReducedMotion } from "@/lib/motion";
import { FEATURED_POSTS } from "@/data/featured";
import { FEATURED_TITLE_EN } from "@/data/site";
import type { PostSummary } from "@/lib/post-utils";
import { formatDate, imageFor, stripTitleTags } from "@/lib/post-utils";
import { displayTitle } from "@/components/article/article-card";

gsap.registerPlugin(ScrollTrigger);

// v3 cover-story hero — classic high-end magazine hero, light background.
// Large Dior Fall 2027 image, serif headline, kicker, date/location meta,
// CTA. NO 3D, NO eclipse disc, NO black hero. GSAP: kinetic headline
// (word-by-word), parallax on the image (transform only, scrub).
export default function Hero({ heroPost }: { heroPost: PostSummary }) {
  const t = useT();
  const lang = useLang();
  const reduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const imageWrapRef = useRef<HTMLDivElement>(null);

  const title =
    lang === "en"
      ? FEATURED_TITLE_EN[heroPost.slug] ?? stripTitleTags(heroPost.title)
      : stripTitleTags(heroPost.title);
  const words = title.split(" ");
  const img = heroPost.featuredImage;
  const nextThree = FEATURED_POSTS.filter((p) => p.slug !== heroPost.slug).slice(0, 3);

  useGSAP(
    () => {
      if (reduced) return;
      const ctx = gsap.context(() => {
        gsap.fromTo(
          ".hero-word",
          { yPercent: 110, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.9,
            ease: "power3.out",
            stagger: 0.06,
          },
        );
        gsap.fromTo(
          ".hero-fade",
          { opacity: 0, y: 16 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: "power3.out",
            stagger: 0.12,
            delay: 0.5,
          },
        );
        gsap.fromTo(
          ".hero-image",
          { scale: 1.06 },
          {
            scale: 1,
            duration: 1.4,
            ease: "power3.out",
            delay: 0.3,
          },
        );
        gsap.to(imageWrapRef.current, {
          yPercent: -6,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      }, sectionRef);
      return () => ctx.revert();
    },
    { scope: sectionRef, dependencies: [reduced, lang] },
  );

  // Magnetic CTA (Motion micro-interaction — never for scroll-linked work).
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 200, damping: 18 });
  const sy = useSpring(my, { stiffness: 200, damping: 18 });

  return (
    <section
      ref={sectionRef}
      aria-label={t("featured")}
      className="relative overflow-hidden bg-paper"
    >
      <div className="mx-auto max-w-7xl px-6 pt-10 lg:px-10 lg:pt-14">
        {/* Kicker row — Vogue cover-line pattern */}
        <p className="hero-fade flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold tracking-[0.25em] text-accent uppercase">
          <span>{t("heroKicker")}</span>
          <span aria-hidden="true" className="inline-block size-1.5 rounded-full bg-accent" />
          <span className="text-muted normal-case tracking-normal">
            {formatDate(heroPost.date, lang)} · Dublin
          </span>
        </p>

        <div className="mt-6 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            {/* Kinetic headline — word-by-word, overflow-hidden line masks */}
            <h1 className="font-display text-[2.75rem] leading-[1.05] font-bold text-ink sm:text-6xl lg:text-[4.5rem]">
              {words.map((w, i) => (
                <span
                  key={i}
                  className="inline-block overflow-hidden pb-1 align-bottom"
                >
                  <span className="hero-word inline-block will-change-transform">
                    {w}
                    {i < words.length - 1 ? " " : ""}
                  </span>
                </span>
              ))}
            </h1>

            <p className="hero-fade mt-6 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
              {heroPost.excerpt.replace(/<[^>]+>/g, "")}
            </p>

            <div className="hero-fade mt-8 flex flex-wrap items-center gap-5">
              <motion.div
                style={{ x: sx, y: sy }}
                onMouseMove={(e) => {
                  if (reduced) return;
                  const r = e.currentTarget.getBoundingClientRect();
                  mx.set((e.clientX - r.left - r.width / 2) * 0.15);
                  my.set((e.clientY - r.top - r.height / 2) * 0.15);
                }}
                onMouseLeave={() => {
                  mx.set(0);
                  my.set(0);
                }}
              >
                <Link
                  href={`/${heroPost.slug}/`}
                  className="inline-flex min-h-12 items-center gap-2 bg-accent px-6 text-xs font-semibold tracking-[0.2em] text-white uppercase transition-colors hover:bg-accent-strong"
                >
                  {t("heroCta")}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </motion.div>
              <Link
                href="/category/in-out/"
                className="link-sweep text-sm font-semibold text-accent"
              >
                {lang === "fr" ? "Toutes les rubriques" : "All sections"}
              </Link>
            </div>
          </div>

          {/* Right rail — "À la une" numbered mini-list (The Cut pattern) */}
          <aside aria-label={t("featured")} className="hero-fade lg:col-span-4">
            <div className="border-t-2 border-ink pt-4 lg:border-t-0 lg:border-l lg:border-hairline lg:pl-8 lg:pt-0">
              <p className="text-xs font-semibold tracking-[0.25em] text-accent uppercase">
                {t("featured")}
              </p>
              <ol className="mt-4 space-y-5">
                {nextThree.map((p, i) => (
                  <li key={p.slug} className="group">
                    <Link href={`/${p.slug}/`} className="flex gap-4">
                      <span className="font-display text-2xl font-bold text-accent/40 transition-colors group-hover:text-accent">
                        {String(i + 2).padStart(2, "0")}
                      </span>
                      <span>
                        <span className="font-display block text-base leading-snug font-bold group-hover:text-accent">
                          {displayTitle(p, lang)}
                        </span>
                        <span className="mt-1 block text-xs text-muted">
                          {formatDate(p.date, lang)}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ol>
            </div>
          </aside>
        </div>

        {/* Cover image — large, light, parallax; caption band below */}
        <figure className="hero-fade mt-10 lg:mt-14">
          <div
            ref={imageWrapRef}
            className="relative overflow-hidden border border-hairline will-change-transform"
          >
            <Image
              src={imageFor(heroPost.slug, true)}
              alt={img?.alt || title}
              width={img?.full_width ?? img?.width ?? 1600}
              height={img?.full_height ?? img?.height ?? 1067}
              sizes="(max-width: 1024px) 100vw, 80vw"
              priority
              className="hero-image aspect-[16/10] h-auto w-full object-cover will-change-transform"
            />
          </div>
          <figcaption className="mt-3 flex flex-wrap items-baseline justify-between gap-2 text-sm text-muted">
            <span>{img?.alt || title}</span>
            <span className="text-xs tracking-[0.2em] uppercase">
              {lang === "fr" ? "Photographie — Défilé Dior" : "Photograph — Dior show"}
            </span>
          </figcaption>
        </figure>

        <p className="hero-fade mt-10 flex items-center justify-center gap-2 pb-10 text-xs font-semibold tracking-[0.25em] text-muted uppercase">
          {t("heroScroll")}
          <ArrowDown className="size-4 animate-bounce" aria-hidden="true" />
        </p>
      </div>
    </section>
  );
}
