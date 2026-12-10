"use client";

import { useState, type FormEvent } from "react";
import { useT } from "@/lib/lang";
import Reveal from "@/components/ui/reveal";

// Newsletter — validated, POSTs to /api/newsletter which appends the
// address to data/subscribers.json (real local store, no fake success).
export default function Newsletter() {
  const t = useT();
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "error" | "done" | "busy">("idle");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setState("error");
      return;
    }
    setState("busy");
    try {
      const res = await fetch("/api/newsletter/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      setState(res.ok ? "done" : "error");
    } catch {
      setState("error");
    }
  };

  return (
    <section aria-label={t("newsletterTitle")} className="bg-ink text-paper">
      <div className="mx-auto max-w-7xl px-6 py-20 lg:px-10 lg:py-24">
        <Reveal>
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold tracking-[0.25em] text-oxblood-bright uppercase">
                03
              </p>
              <h2 className="font-display mt-3 text-3xl font-bold sm:text-4xl">
                {t("newsletterTitle")}
              </h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-white/70">
                {t("newsletterText")}
              </p>
            </div>
            <div className="lg:col-span-5">
              {state === "done" ? (
                <p role="status" className="border border-oxblood-bright p-6 text-sm leading-relaxed">
                  {t("subscribed")}
                </p>
              ) : (
                <form onSubmit={submit} noValidate className="flex flex-col gap-3 sm:flex-row">
                  <label htmlFor="newsletter-email" className="sr-only">
                    {t("newsletterPlaceholder")}
                  </label>
                  <input
                    id="newsletter-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setState("idle");
                    }}
                    placeholder={t("newsletterPlaceholder")}
                    aria-invalid={state === "error"}
                    className="min-h-12 flex-1 border border-white/40 bg-transparent px-4 text-sm text-paper placeholder:text-white/50 focus:border-paper focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={state === "busy"}
                    className="min-h-12 bg-oxblood px-6 text-xs font-semibold tracking-[0.25em] text-paper uppercase transition-colors hover:bg-oxblood-bright disabled:opacity-60"
                  >
                    {t("subscribe")}
                  </button>
                </form>
              )}
              {state === "error" && (
                <p role="alert" className="mt-3 text-sm text-oxblood-bright">
                  {t("newsletterError")}
                </p>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
