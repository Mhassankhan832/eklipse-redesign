"use client";

import { useState, type FormEvent } from "react";
import { DotPattern } from "@/components/ui/dot-pattern";
import { PulsatingButton } from "@/components/ui/pulsating-button";
import { useT } from "@/lib/lang";
import { Reveal } from "@/components/ui/reveal";

/**
 * Newsletter band — "La lettre d'Eklipse". Magic UI DotPattern (faint teal,
 * glow off) as the band texture; the single Subscribe CTA is a
 * PulsatingButton (pulseColor teal). POSTs to /api/newsletter; success only
 * after a real write (200 + { ok: true }).
 */
export function Newsletter() {
  const t = useT();
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setState("error");
      return;
    }
    setState("sending");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        setState("done");
      } else {
        setState("error");
      }
    } catch {
      setState("error");
    }
  }

  return (
    <section className="relative overflow-hidden border-t border-hairline bg-accent-soft">
      <DotPattern
        className="pointer-events-none absolute inset-0 text-[#0D3D38] opacity-[0.08] [mask-image:radial-gradient(600px_circle_at_center,white,transparent)]"
        width={20}
        height={20}
        glow={false}
      />
      <div className="relative mx-auto max-w-7xl px-6 py-16 lg:px-10 lg:py-20">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">
              Newsletter
            </p>
            <h2 className="mt-3 font-serif text-3xl leading-tight font-bold text-ink lg:text-4xl">
              {t("newsletterTitle")}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-muted">
              {t("newsletterText")}
            </p>
            {state === "done" ? (
              <p role="status" className="mt-8 border border-teal-8/50 bg-paper px-6 py-4 text-base text-accent">
                {t("subscribed")}
              </p>
            ) : (
              <form onSubmit={onSubmit} className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
                <label htmlFor="newsletter-email" className="sr-only">
                  {t("newsletterPlaceholder")}
                </label>
                <input
                  id="newsletter-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t("newsletterPlaceholder")}
                  className="w-full max-w-sm border border-hairline bg-paper px-4 py-3 text-base text-ink outline-none placeholder:text-muted focus:border-teal-8"
                />
                <PulsatingButton
                  type="submit"
                  pulseColor="#0D3D38"
                  duration="2s"
                  disabled={state === "sending"}
                  className="bg-accent px-6 py-3 text-base font-semibold text-white hover:bg-accent-strong disabled:opacity-60"
                >
                  {t("subscribe")}
                </PulsatingButton>
              </form>
            )}
            {state === "error" && (
              <p role="alert" className="mt-4 text-sm text-[#a02c2c]">
                {t("newsletterError")}
              </p>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
