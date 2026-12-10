"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Menu, Search, X } from "lucide-react";
import { LIVE_CATEGORIES } from "@/data/site";
import { LOGO_BLACK, LOGO_WHITE } from "@/lib/assets";
import { useLang, useSetLang, useT } from "@/lib/lang";
import { useMotionToggle } from "@/lib/motion";
import SearchModal from "./search-modal";
import type { PostSummary } from "@/lib/post-utils";

// v3 header — desktop: logo LEFT, nav CENTRE, search icon + small EN/FR
// text toggle RIGHT (12px text, no boxes/borders/backgrounds).
// Mobile (390px): hamburger LEFT, logo CENTRE, search RIGHT; NO EN/FR in
// the bar — EN/FR live INSIDE the off-canvas menu only.
export default function Header({ searchIndex }: { searchIndex: PostSummary[] }) {
  const t = useT();
  const lang = useLang();
  const setLang = useSetLang();
  const { reduced, toggle } = useMotionToggle();
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const searchBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    closeBtnRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open ]);

  const langToggle = useMemo(
    () => (
      <div role="group" aria-label="Langue / Language" className="flex items-center gap-2">
        {(["fr", "en"] as const).map((l) => (
          <button
            key={l}
            type="button"
            onClick={() => setLang(l)}
            aria-pressed={lang === l}
            className={`text-xs font-semibold tracking-[0.15em] uppercase transition-colors ${
              lang === l
                ? "text-accent underline decoration-accent underline-offset-4"
                : "text-muted hover:text-accent"
            }`}
          >
            {l === "fr" ? "FR" : "EN"}
          </button>
        ))}
      </div>
    ),
    [lang, setLang],
  );

  return (
    <>
      <header
        className={`sticky top-0 z-50 bg-paper ${
          scrolled ? "border-b border-hairline" : "border-b border-transparent"
        }`}
      >
        {/* Mobile bar: hamburger LEFT, logo CENTRE, search RIGHT */}
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-6 lg:hidden">
          <button
            ref={menuBtnRef}
            type="button"
            onClick={() => setOpen(true)}
            aria-label={t("menu")}
            aria-expanded={open}
            className="flex min-h-11 min-w-11 items-center justify-center text-ink transition-colors hover:text-accent"
          >
            <Menu className="size-6" />
          </button>
          <Link href="/" aria-label="Eklipse Magazine — Accueil" className="shrink-0">
            <Image
              src={LOGO_BLACK}
              alt="Eklipse Magazine"
              width={2400}
              height={614}
              priority
              className="h-7 w-auto"
            />
          </Link>
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label={t("search")}
            className="flex min-h-11 min-w-11 items-center justify-center text-ink transition-colors hover:text-accent"
          >
            <Search className="size-5" />
          </button>
        </div>

        {/* Desktop bar: logo LEFT, nav CENTRE, search + EN/FR RIGHT */}
        <div className="mx-auto hidden h-20 max-w-7xl items-center justify-between gap-4 px-10 lg:flex">
          <Link href="/" aria-label="Eklipse Magazine — Accueil" className="shrink-0">
            <Image
              src={LOGO_BLACK}
              alt="Eklipse Magazine"
              width={2400}
              height={614}
              priority
              className="h-10 w-auto"
            />
          </Link>

          <nav aria-label="Rubriques" className="flex items-center gap-7">
            {LIVE_CATEGORIES.map((c) => (
              <Link
                key={c.slug}
                href={`/category/${c.slug}/`}
                className="link-sweep text-xs font-semibold tracking-[0.2em] text-ink uppercase transition-colors hover:text-accent"
              >
                {lang === "fr" ? c.nameFr : c.nameEn}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-5">
            {langToggle}
            <button
              ref={searchBtnRef}
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label={t("search")}
              className="flex min-h-11 min-w-11 items-center justify-center text-ink transition-colors hover:text-accent"
            >
              <Search className="size-5" />
            </button>
          </div>
        </div>
      </header>

      <SearchModal
        open={searchOpen}
        posts={searchIndex}
        onClose={() => {
          setSearchOpen(false);
          searchBtnRef.current?.focus();
        }}
      />

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[60] flex flex-col bg-paper text-ink"
            role="dialog"
            aria-modal="true"
            aria-label={t("menu")}
          >
            <div className="flex h-16 items-center justify-between px-6">
              <Image
                src={LOGO_BLACK}
                alt="Eklipse Magazine"
                width={2400}
                height={614}
                className="h-7 w-auto"
              />
              <button
                ref={closeBtnRef}
                type="button"
                onClick={() => {
                  setOpen(false);
                  menuBtnRef.current?.focus();
                }}
                aria-label={t("close")}
                className="flex min-h-11 min-w-11 items-center justify-center"
              >
                <X className="size-6" />
              </button>
            </div>
            <nav
              aria-label="Menu"
              className="flex flex-1 flex-col justify-center gap-2 px-6"
            >
              {LIVE_CATEGORIES.map((c, i) => (
                <motion.div
                  key={c.slug}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 + i * 0.05, duration: 0.4 }}
                >
                  <Link
                    href={`/category/${c.slug}/`}
                    onClick={() => setOpen(false)}
                    className="font-display block py-3 text-4xl font-bold hover:text-accent"
                  >
                    <span className="mr-3 text-sm text-accent">
                      0{i + 1}
                    </span>
                    {lang === "fr" ? c.nameFr : c.nameEn}
                  </Link>
                </motion.div>
              ))}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.4 }}
                className="mt-6 flex flex-wrap gap-6 border-t border-hairline pt-6 text-sm"
              >
                <Link href="/about/" onClick={() => setOpen(false)}>
                  {t("about")}
                </Link>
                <Link href="/collaborations/" onClick={() => setOpen(false)}>
                  {t("collaborations")}
                </Link>
                <Link href="/contact/" onClick={() => setOpen(false)}>
                  {t("contact")}
                </Link>
              </motion.div>
              {/* EN/FR lives INSIDE the off-canvas menu only */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35, duration: 0.4 }}
                className="mt-6 flex items-center gap-4 border-t border-hairline pt-6"
              >
                <span className="text-xs font-semibold tracking-[0.2em] text-muted uppercase">
                  {lang === "fr" ? "Langue" : "Language"}
                </span>
                {langToggle}
                <button
                  type="button"
                  onClick={toggle}
                  aria-pressed={reduced}
                  className="ml-auto text-xs font-semibold tracking-[0.15em] text-muted uppercase hover:text-accent"
                >
                  {reduced ? t("restoreMotion") : t("reduceMotion")}
                </button>
              </motion.div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
