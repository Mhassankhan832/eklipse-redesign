"use client";

import { ScrollProgress } from "@/components/ui/scroll-progress";
import { useReducedMotion } from "@/lib/motion";

/** Thin teal reading-progress bar (Magic UI ScrollProgress, teal solid —
 * the component's purple gradient was replaced at the source). Hidden
 * under reduced motion (Tier 1). */
export function ProgressBar() {
  const reduced = useReducedMotion();
  if (reduced) return null;
  return <ScrollProgress className="h-[3px] bg-[#0D3D38]" />;
}
