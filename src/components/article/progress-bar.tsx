"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useReducedMotion } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger);

// Reading progress — GSAP ScrollTrigger scrub, scaleX only (transform-only).
// Under reduced motion the bar is hidden (no scroll-linked animation).
export default function ProgressBar() {
  const barRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useGSAP(() => {
    if (reduced || !barRef.current) return;
    gsap.fromTo(
      barRef.current,
      { scaleX: 0 },
      {
        scaleX: 1,
        ease: "none",
        scrollTrigger: {
          trigger: document.body,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.3,
        },
      },
    );
  }, [reduced]);

  if (reduced) return null;
  return (
    <div
      aria-hidden="true"
      className="fixed inset-x-0 top-0 z-[55] h-0.5 bg-transparent"
    >
      <div
        ref={barRef}
        className="h-full w-full origin-left bg-oxblood will-change-transform"
      />
    </div>
  );
}
