"use client";

import { useRef, type MouseEvent } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { motion } from "motion/react";
import { useLang, useT } from "@/lib/lang";
import { useReducedMotion } from "@/lib/motion";
import { FEATURED_POSTS } from "@/data/featured";
import ArticleCard from "@/components/article/article-card";
import Reveal from "@/components/ui/reveal";

gsap.registerPlugin(ScrollTrigger);

// Homepage bento — the magicuidesign pattern: 12-col grid,
// 1 large (8×2) + 2 tall (4×1) + 3 standard (4×1) + 1 wide (12×1).
// Cards animate in with an 80ms stagger, y: 24 -> 0, once.
// Spotlight: soft accent radial follow-spot on hover, desktop pointer only.
// Tilt: small 3D tilt on hover via Motion (transform only).
function SpotlightCard({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    if (reduced || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    ref.current.style.setProperty("--mx", `${e.clientX - r.left}px`);
    ref.current.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={onMove}
      whileHover={reduced ? undefined : { rotateX: 1.2, rotateY: -1.2 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      style={{ transformPerspective: 900 }}
      className={`bento-card spotlight-border group relative bg-paper ${className}`}
    >
      <span
        aria-hidden="true"
        className="spotlight pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      />
      {children}
    </motion.div>
  );
}

export default function Bento() {
  const t = useT();
  const lang = useLang();
  const reduced = useReducedMotion();
  const gridRef = useRef<HTMLDivElement>(null);
  const featured = FEATURED_POSTS;

  useGSAP(
    () => {
      if (reduced) return;
      const ctx = gsap.context(() => {
        gsap.fromTo(
          ".bento-card",
          { y: 24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            ease: "power3.out",
            stagger: 0.08,
            scrollTrigger: {
              trigger: gridRef.current,
              start: "top 85%",
              once: true,
            },
          },
        );
      }, gridRef);
      return () => ctx.revert();
    },
    { scope: gridRef, dependencies: [reduced] },
  );

  const [first, ...rest] = featured;
  const tall = rest.slice(0, 2);
  const standard = rest.slice(2, 5);
  const wide = rest[5];

  return (
    <section aria-label={t("featured")} className="mx-auto max-w-7xl px-6 py-20 lg:px-10 lg:py-32">
      <Reveal>
        <div className="flex items-end justify-between border-b border-ink pb-4">
          <h2 className="font-display text-3xl font-bold sm:text-4xl">{t("featured")}</h2>
          <span className="font-display text-4xl font-black text-accent">01</span>
        </div>
      </Reveal>
      <div ref={gridRef} className="mt-10 grid gap-8 lg:grid-cols-12">
        {first && (
          <SpotlightCard className="lg:col-span-8 lg:row-span-2">
            <ArticleCard post={first} lang={lang} index={0} large />
          </SpotlightCard>
        )}
        {tall.map((p, i) => (
          <SpotlightCard key={p.slug} className="lg:col-span-4">
            <ArticleCard post={p} lang={lang} index={i + 1} />
          </SpotlightCard>
        ))}
        {standard.map((p, i) => (
          <SpotlightCard key={p.slug} className="lg:col-span-4">
            <ArticleCard post={p} lang={lang} index={i + 3} />
          </SpotlightCard>
        ))}
        {wide && (
          <SpotlightCard className="lg:col-span-12">
            <ArticleCard post={wide} lang={lang} index={6} large />
          </SpotlightCard>
        )}
      </div>
    </section>
  );
}
