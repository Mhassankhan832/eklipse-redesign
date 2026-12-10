"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

// Reduced-motion tiers (DESIGN_SYSTEM §14 + accessible-animation skill):
// tier 1 (reduce) — all scroll choreography, marquee, parallax and the 3D
// disc become static; tier 2 (no-preference) — full experience.
// One hook + one provider; components never check the media query ad hoc.
const QUERY = "(prefers-reduced-motion: reduce)";

const MotionContext = createContext<{
  reduced: boolean;
  userOverride: boolean | null;
  toggleOverride: () => void;
}>({ reduced: false, userOverride: null, toggleOverride: () => {} });

export function MotionProvider({ children }: { children: ReactNode }) {
  const [osReduced, setOsReduced] = useState(false);
  const [userOverride, setUserOverride] = useState<boolean | null>(null);

  useEffect(() => {
    const mq = window.matchMedia(QUERY);
    setOsReduced(mq.matches);
    const handler = (e: MediaQueryListEvent) => setOsReduced(e.matches);
    mq.addEventListener("change", handler);
    try {
      const saved = window.localStorage.getItem("eklipse-reduce-motion");
      if (saved === "1") setUserOverride(true);
      if (saved === "0") setUserOverride(false);
    } catch {
      /* ignore */
    }
    return () => mq.removeEventListener("change", handler);
  }, []);

  const reduced = userOverride ?? osReduced;

  useEffect(() => {
    document.documentElement.dataset.motion =
      reduced ? "reduced" : "full";
  }, [reduced]);

  const toggleOverride = useCallback(() => {
    setUserOverride((prev) => {
      const next = !(prev ?? osReduced);
      try {
        window.localStorage.setItem("eklipse-reduce-motion", next ? "1" : "0");
      } catch {
        /* ignore */
      }
      return next;
    });
  }, [osReduced]);

  const value = useMemo(
    () => ({ reduced, userOverride, toggleOverride }),
    [reduced, userOverride, toggleOverride],
  );
  return (
    <MotionContext.Provider value={value}>{children}</MotionContext.Provider>
  );
}

export function useReducedMotion(): boolean {
  return useContext(MotionContext).reduced;
}

export function useMotionToggle(): {
  reduced: boolean;
  toggle: () => void;
} {
  const { reduced, toggleOverride } = useContext(MotionContext);
  return { reduced, toggle: toggleOverride };
}
