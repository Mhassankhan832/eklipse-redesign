"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Menu, Search, X } from "lucide-react";
import { LIVE_CATEGORIES } from "@/data/site";
import { LOGO_BLACK, LOGO_WHITE } from "@/lib/assets";
import { useLang, useSetLang, useT } from "@/lib/lang";

export default function Header() {
  const t = useT();
  const lang = useLang();
  const setLang = useSetLang();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);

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

  return (
    <>
      <header
        className={`sticky top-0 z-50 bg-paper ${scrolled ? "border-b border-ink" : "border-b border-transparent"}`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-6 lg:h-20 lg:px-10">
          <Link href="/" aria-label="Eklipse Magazine — Accueil" className="shrink-0">
            <Image
              src={LOGO_BLACK}
              alt="Eklipse Magazine"
              width={2400}
              height={614}
              priority
              className="h-8 w-auto lg:h-10"
            />
          </Link>

          <nav aria-label="Rubriques" className="hidden items-center gap-7 lg:flex">
            {LIVE_CATEGORIES.map((c) => (
              <Link
                key={c.slug}
                href={`/category/${c.slug}/`}
                className="text-xs font-semibold tracking-[0.2em] text-ink uppercase transition-colors hover:text-oxblood"
              >
                {lang === "fr" ? c.nameFr : c.nameEn}
              </Link>
            ))}
            <Link
              href="/blog/"
              className="text-xs font-semibold tracking-[0.2em] text-ink uppercase transition-colors hover:text-oxblood"
            >
              {t("blog")}
            </Link>
          </nav>

          <div className="flex items-center gap-1 sm:gap-2">
            <div
              role="group"
              aria-label="Langue / Language"
              className="flex items-center border border-ink"
            >
              {(["fr", "en"] as const).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setLang(l)}
                  aria-pressed={lang === l}
                  className={`min-h-11 min-w-11 px-2 text-xs font-semibold tracking-widest uppercase transition-colors ${
                    lang === l ? "bg-ink text-paper" : "text-ink hover:text-oxblood"
                  }`}
                >
                  {l === "fr" ? "FR" : "EN"}
                </button>
              ))}
            </div>
            <Link
              href="/search/"
              aria-label={t("search")}
              className="flex min-h-11 min-w-11 items-center justify-center text-ink transition-colors hover:text-oxblood"
            >
              <Search className="size-5" />
            </Link>
            <button
              ref={menuBtnRef}
              type="button"
              onClick={() => setOpen(true)}
              aria-label={t("menu")}
              aria-expanded={open}
              className="flex min-h-11 min-w-11 items-center justify-center text-ink transition-colors hover:text-oxblood lg:hidden"
            >
              <Menu className="size-6" />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[60] flex flex-col bg-ink text-paper"
            role="dialog"
            aria-modal="true"
            aria-label={t("menu")}
          >
            <div className="flex h-16 items-center justify-between px-6">
              <Image
                src={LOGO_WHITE}
                alt="Eklipse Magazine"
                width={2400}
                height={614}
                className="h-8 w-auto"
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
                    className="font-display block py-3 text-4xl font-bold hover:text-oxblood-bright"
                  >
                    <span className="mr-3 text-sm text-oxblood-bright">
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
                className="mt-6 flex gap-6 border-t border-white/20 pt-6 text-sm"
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
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
