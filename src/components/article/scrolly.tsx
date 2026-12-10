"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useReducedMotion } from "@/lib/motion";
import { imageFor } from "@/lib/post-utils";
import type { Post } from "@/lib/content";

gsap.registerPlugin(ScrollTrigger);

// Scrollytelling — the scrollama step model, implemented with GSAP
// ScrollTrigger (no scrollama package): sticky visual left, scrolling text
// steps right. Each step fires onStepEnter / onStepProgress semantics via
// ScrollTrigger callbacks; the active step gets full opacity, the others
// dim. Mobile falls back to stacked image-then-text, no stickiness.
export default function Scrolly({
  post,
  steps,
  level = 2,
}: {
  post: Post;
  steps: { heading: string; html: string }[];
  level?: 2 | 3;
}) {
  const reduced = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const img = post.featuredImage;

  useGSAP(
    () => {
      if (reduced) return;
      const ctx = gsap.context(() => {
        gsap.utils.toArray<HTMLElement>(".scrolly-step").forEach((el, i) => {
          ScrollTrigger.create({
            trigger: el,
            start: "top 60%",
            end: "bottom 40%",
            onEnter: () => setActive(i),
            onEnterBack: () => setActive(i),
            onUpdate: (self) => {
              // Step progress 0..1 drives the step's own opacity fade.
              if (self.progress > 0 && self.progress < 1) setActive(i);
            },
          });
        });
      }, rootRef);
      return () => ctx.revert();
    },
    { scope: rootRef, dependencies: [reduced] },
  );

  return (
    <div ref={rootRef} className="grid gap-10 lg:grid-cols-12">
      {/* Sticky visual — desktop only */}
      <div className="hidden lg:block lg:col-span-5">
        <div className="sticky top-28">
          <div className="relative aspect-[4/5] overflow-hidden border border-ink/10">
            <Image
              src={imageFor(post.slug, true)}
              alt={img?.alt ?? post.title}
              width={img?.full_width ?? img?.width ?? 768}
              height={img?.full_height ?? img?.height ?? 512}
              sizes="(max-width: 1024px) 0vw, 40vw"
              className="h-full w-full object-cover"
            />
          </div>
          <p className="mt-3 flex items-center gap-2 text-xs text-smoke">
            <span className="inline-block size-2 rounded-full bg-oxblood" aria-hidden="true" />
            Étape {active + 1} / {steps.length}
          </p>
        </div>
      </div>

      {/* Scrolling steps */}
      <div className="lg:col-span-7">
        {steps.map((step, i) => {
          const idMatch = step.html.match(
            new RegExp(`<h${level}[^>]*id="([^"]+)"[^>]*>`, "i"),
          );
          const stepId = idMatch?.[1];
          return (
          <div
            key={i}
            data-step={i}
            className="scrolly-step flex min-h-[45vh] items-center border-t border-ink/10 py-10 first:border-t-0 lg:min-h-[60vh]"
            style={{
              opacity: reduced ? 1 : active === i ? 1 : 0.45,
              transition: "opacity 600ms cubic-bezier(0.22,1,0.36,1)",
            }}
          >
            <div className="article-body w-full">
              {step.heading &&
                (level === 2 ? (
                  <h2 id={stepId} className="font-display text-2xl font-bold sm:text-3xl">{step.heading}</h2>
                ) : (
                  <h3 id={stepId} className="font-display text-2xl font-bold sm:text-3xl">{step.heading}</h3>
                ))}
              <div
                className="mt-4"
                dangerouslySetInnerHTML={{
                  __html: step.html.replace(
                    new RegExp(`<h${level}[^>]*>[\\s\\S]*?<\/h${level}>`, "i"),
                    "",
                  ),
                }}
              />
            </div>
          </div>
          );
        })}
      </div>
    </div>
  );
}
