"use client";

import Image from "next/image";
import Link from "next/link";
import {
  CATEGORY_COUNTS,
  CONTACT_EMAIL,
  LIVE_CATEGORIES,
  TOTAL_POSTS,
} from "@/data/site";
import { useLang, useT } from "@/lib/lang";
import { LOGO_BLACK } from "@/lib/assets";
import { useMotionToggle } from "@/lib/motion";

// v3 footer — light paper, hairline rules, teal accents. No Blog link
// (the /blog route is deleted); "All articles" now points at the first
// category band via the home page sections.
export default function Footer() {
  const t = useT();
  const lang = useLang();
  const { reduced, toggle } = useMotionToggle();

  return (
    <footer className="mt-24 border-t border-hairline bg-surface">
      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <Image
              src={LOGO_BLACK}
              alt="Eklipse Magazine"
              width={2400}
              height={614}
              className="h-10 w-auto"
            />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-muted">
              {t("footerAbout")}
            </p>
            <p className="mt-4 text-sm">
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="font-semibold text-accent underline-offset-4 hover:underline"
              >
                {CONTACT_EMAIL}
              </a>
            </p>
          </div>

          <nav aria-label={t("categories")} className="md:col-span-3">
            <h2 className="text-xs font-semibold tracking-[0.25em] text-accent uppercase">
              {t("categories")}
            </h2>
            <ul className="mt-4 space-y-2 text-sm">
              {LIVE_CATEGORIES.map((c) => (
                <li key={c.slug}>
                  <Link
                    href={`/category/${c.slug}/`}
                    className="hover:text-accent"
                  >
                    {lang === "fr" ? c.nameFr : c.nameEn} (
                    {CATEGORY_COUNTS[c.slug]})
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/#latest" className="hover:text-accent">
                  {t("allArticles")} ({TOTAL_POSTS})
                </Link>
              </li>
            </ul>
          </nav>

          <nav aria-label={t("pages")} className="md:col-span-4">
            <h2 className="text-xs font-semibold tracking-[0.25em] text-accent uppercase">
              {t("pages")}
            </h2>
            <ul className="mt-4 space-y-2 text-sm">
              <li>
                <Link href="/about/" className="hover:text-accent">
                  {t("about")}
                </Link>
              </li>
              <li>
                <Link href="/collaborations/" className="hover:text-accent">
                  {t("collaborations")}
                </Link>
              </li>
              <li>
                <Link href="/contact/" className="hover:text-accent">
                  {t("contact")}
                </Link>
              </li>
              <li>
                <Link href="/authors/" className="hover:text-accent">
                  {t("authors")}
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy/" className="hover:text-accent">
                  {t("privacy")}
                </Link>
              </li>
            </ul>
            <button
              type="button"
              onClick={toggle}
              aria-pressed={reduced}
              className="mt-6 border border-hairline bg-paper px-4 py-2 text-xs font-semibold tracking-[0.2em] uppercase transition-colors hover:border-accent hover:text-accent"
            >
              {reduced ? t("restoreMotion") : t("reduceMotion")}
            </button>
          </nav>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-hairline pt-6 text-xs text-muted sm:flex-row sm:justify-between">
          <p>© 2026 Eklipse Magazine — {t("tagline")}</p>
          <p>
            {lang === "fr"
              ? "Beauté · Gastronomie · Lifestyle · In&Out"
              : "Beauty · Gourmet · Lifestyle · In&Out"}
          </p>
        </div>
      </div>
    </footer>
  );
}
