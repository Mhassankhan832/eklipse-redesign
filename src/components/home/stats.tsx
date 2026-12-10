"use client";

import { NumberTicker } from "@/components/ui/number-ticker";
import { useT } from "@/lib/lang";
import { Reveal } from "@/components/ui/reveal";

/** Stats row — Magic UI NumberTicker, ink colour (the component's
 * text-black default is overridden via className). */
export function StatsRow() {
  const t = useT();
  const stats = [
    { value: 56, label: t("statsStories") },
    { value: 4, label: t("statsCategories") },
    { value: 7, label: t("statsFeatured") },
  ];
  return (
    <section className="border-y border-hairline bg-surface">
      <div className="mx-auto grid max-w-7xl grid-cols-3 gap-8 px-6 py-12 lg:px-10">
        {stats.map((s, i) => (
          <Reveal key={s.label} delay={i * 0.08}>
            <div className="text-center">
              <NumberTicker
                value={s.value}
                className="font-serif text-5xl font-bold text-ink"
              />
              <p className="mt-2 text-xs font-semibold uppercase tracking-[0.2em] text-muted">
                {s.label}
              </p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
