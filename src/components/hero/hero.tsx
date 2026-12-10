"use client";

import { useRef } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { motion, useMotionValue, useSpring } from "motion/react";
import { ArrowDown, ArrowRight } from "lucide-react";
import { useLang, useT } from "@/lib/lang";
import { useReducedMotion } from "@/lib/motion";
import { FEATURED_TITLE_EN } from "@/data/site";
import type { PostSummary } from "@/lib/post-utils";
import { stripTitleTags } from "@/lib/post-utils";

// Lazy 3D — ssr:false, canvas only; a static CSS disc shows underneath
// (and alone when WebGL is unavailable or motion is reduced).
const EclipseDisc = dynamic(() => import("./eclipse-disc"), { ssr: false });

gsap.registerPlugin(ScrollTrigger);

export default function Hero({ heroPost }: { heroPost: PostSummary }) {
  const t = useT();
  const lang = useLang();
  const reduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const progressRef = useRef(0); // scroll phase: 0 = full white, 0.5 = totality
  const discWrapRef = useRef<HTMLDivElement>(null);

  const title =
    lang === "en"
      ? FEATURED_TITLE_EN[heroPost.slug] ?? stripTitleTags(heroPost.title)
      : stripTitleTags(heroPost.title);
  const words = title.split(" ");

  // GSAP: kinetic headline reveal (word-by-word, power3.out) + ScrollTrigger
  // scrub driving the eclipse disc (scrub: 1, ~150vh of scroll distance).
  useGSAP(
    () => {
      if (reduced) {
        progressRef.current = 0.5; // totality frame, static
        return;
      }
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
          { opacity: 1, y: 0, duration: 0.8, ease: "power3.out", stagger: 0.12, delay: 0.5 },
        );
        ScrollTrigger.create({
          trigger: sectionRef.current,
          start: "top top",
          end: "bottom top",
          scrub: 1,
          onUpdate: (self) => {
            progressRef.current = self.progress;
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
      aria-label={t("eclipseAlt")}
      className="relative overflow-hidden bg-ink text-paper"
      style={{ minHeight: "150vh" }}
    >
      <div className="sticky top-0 flex h-screen flex-col">
        {/* 3D disc layer (lazy) + static CSS-disc fallback underneath */}
        <div ref={discWrapRef} className="absolute inset-0" aria-hidden="true">
          <div className="absolute top-[28%] left-1/2 size-[48vh] -translate-x-1/2 -translate-y-1/2 rounded-full bg-paper">
            <div className="absolute inset-0 -translate-x-[38%] rounded-full bg-ink" />
            <div className="absolute -inset-3 rounded-full border border-oxblood-bright/70" />
          </div>
          {!reduced && <EclipseDisc progressRef={progressRef} reduced={reduced} />}
        </div>

        <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-end px-6 pb-16 lg:px-10 lg:pb-20">
          <p className="hero-fade text-xs font-semibold tracking-[0.3em] text-oxblood-bright uppercase">
            {t("heroKicker")}
          </p>
          <h1
            ref={headlineRef}
            className="font-display mt-4 max-w-5xl text-[clamp(2.5rem,7vw,5.5rem)] leading-[1.05] font-black"
          >
            {words.map((w, i) => (
              <span key={i} className="inline-block overflow-hidden pb-1 align-bottom">
                <span className="hero-word inline-block will-change-transform">
                  {w}
                  {i < words.length - 1 ? " " : ""}
                </span>
              </span>
            ))}
          </h1>
          <div className="hero-fade mt-8 flex flex-wrap items-center gap-6">
            <motion.div
              style={{ x: reduced ? 0 : sx, y: reduced ? 0 : sy }}
              onMouseMove={(e) => {
                if (reduced) return;
                const r = e.currentTarget.getBoundingClientRect();
                mx.set((e.clientX - (r.left + r.width / 2)) * 0.3);
                my.set((e.clientY - (r.top + r.height / 2)) * 0.3);
              }}
              onMouseLeave={() => {
                mx.set(0);
                my.set(0);
              }}
            >
              <Link
                href={`/${heroPost.slug}/`}
                className="inline-flex min-h-12 items-center gap-3 border border-paper bg-oxblood px-6 text-xs font-semibold tracking-[0.25em] text-paper uppercase transition-colors hover:bg-oxblood-bright"
              >
                {t("heroCta")}
                <ArrowRight className="size-4" />
              </Link>
            </motion.div>
            <span className="flex items-center gap-2 text-xs tracking-[0.25em] text-white/60 uppercase">
              <ArrowDown className="size-4 animate-bounce" />
              {t("heroScroll")}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
