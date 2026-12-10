"use client";

import type { ReactNode } from "react";
import { BlurFade } from "@/components/ui/blur-fade";
import { useReducedMotion } from "@/lib/motion";

/**
 * Scroll reveal built on Magic UI BlurFade. Under reduced motion the
 * reveal becomes a short (≤200ms) fade — Tier 2.
 */
export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <BlurFade
      delay={delay}
      duration={reduced ? 0.2 : 0.6}
      offset={reduced ? 0 : 6}
      blur={reduced ? "0px" : "6px"}
      inView
      className={className}
    >
      {children}
    </BlurFade>
  );
}
