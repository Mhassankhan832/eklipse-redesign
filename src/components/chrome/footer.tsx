"use client";

import Image from "next/image";
import Link from "next/link";
import { LOGO_BLACK } from "@/lib/assets";
import { useLang, useT } from "@/lib/lang";
import { useMotionToggle } from "@/lib/motion";
import { NAV_LINKS, SITE_NAME, STATIC_PAGES } from "@/data/site";
import { categoryName, getLiveCategory } from "@/lib/content";

export function Footer() {
  const lang = useLang();
  const t = useT();
  const { reduced, toggle } = useMotionToggle();
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-hairline bg-surface">
      <div className="mx-auto max-w-7xl px-6 py-14 lg:px-10">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Link href="/" aria-label="Eklipse Magazine — home">
              <Image src={LOGO_BLACK} alt="Eklipse Magazine" width={170} height={46} className="h-10 w-auto" />
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
              {t("footerAbout")}
            </p>
            <p className="mt-3 text-xs tracking-[0.2em] text-muted uppercase">
              {t("tagline")}
            </p>
          </div>
          <nav aria-label={t("categories")}>
            <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-ink">
              {t("categories")}
            </h2>
            <ul className="mt-4 space-y-2.5">
              {NAV_LINKS.map((l) => {
                const cat = getLiveCategory(l.slug);
                return (
                  <li key={l.slug}>
                    <Link
                      href={l.href}
                      className="link-sweep text-sm text-muted hover:text-ink"
                    >
                      {cat ? categoryName(cat, lang) : l.slug}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          <nav aria-label={t("pages")}>
            <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-ink">
              {t("pages")}
            </h2>
            <ul className="mt-4 space-y-2.5">
              {STATIC_PAGES.map((p) => {
                const key =
                  p.slug === "privacy-policy" ? "privacy" : p.slug;
                return (
                  <li key={p.slug}>
                    <Link
                      href={p.href}
                      className="link-sweep text-sm text-muted hover:text-ink"
                    >
                      {t(key as "about" | "collaborations" | "contact" | "privacy" | "authors")}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
        <div className="mt-12 flex flex-col gap-3 border-t border-hairline pt-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {SITE_NAME}. {lang === "fr" ? "Tous droits réservés." : "All rights reserved."}
          </p>
          <button
            type="button"
            onClick={toggle}
            className="text-left underline underline-offset-4 hover:text-ink sm:text-right"
          >
            {reduced ? t("restoreMotion") : t("reduceMotion")}
          </button>
        </div>
      </div>
    </footer>
  );
}
