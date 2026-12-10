"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Menu, Search, X } from "lucide-react";
import { LOGO_BLACK } from "@/lib/assets";
import { useLang, useSetLang, useT, type Lang } from "@/lib/lang";
import { useMotionToggle } from "@/lib/motion";
import { NAV_LINKS, STATIC_PAGES } from "@/data/site";
import { categoryName, getLiveCategory } from "@/lib/content";
import { SearchModal } from "./search-modal";
import type { PostSummary } from "@/lib/post-utils";

function LangToggle({ inMenu = false }: { inMenu?: boolean }) {
  const lang = useLang();
  const setLang = useSetLang();
  const btn = (l: Lang, label: string) => (
    <button
      key={l}
      type="button"
      onClick={() => setLang(l)}
      aria-pressed={lang === l}
      className={`text-xs tracking-wide transition-colors ${
        lang === l
          ? "font-semibold text-accent underline underline-offset-4"
          : "text-muted hover:text-ink"
      } ${inMenu ? "text-base" : ""}`}
    >
      {label}
    </button>
  );
  return (
    <div className="flex items-center gap-1.5" aria-label="Language / Langue">
      {btn("fr", "FR")}
      <span className="text-xs text-hairline" aria-hidden="true">/</span>
      {btn("en", "EN")}
    </div>
  );
}

export function Header({ searchIndex }: { searchIndex: PostSummary[] }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const lang = useLang();
  const t = useT();
  const { reduced, toggle } = useMotionToggle();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    menuButtonRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMenu();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen, closeMenu]);

  const menuLinks = [
    ...NAV_LINKS.map((l, i) => {
      const cat = getLiveCategory(l.slug);
      return {
        href: l.href,
        label: cat ? categoryName(cat, lang) : l.slug,
        num: String(i + 1).padStart(2, "0"),
      };
    }),
    ...STATIC_PAGES.filter((p) => ["about", "collaborations", "contact"].includes(p.slug)).map(
      (p) => ({
        href: p.href,
        label: t(p.slug as "about" | "collaborations" | "contact"),
        num: "",
      }),
    ),
  ];

  return (
    <>
      <header
        className={`sticky top-0 z-40 bg-paper transition-shadow ${
          scrolled ? "border-b border-hairline shadow-[0_1px_0_0_rgba(28,32,36,0.02)]" : "border-b border-transparent"
        }`}
      >
        {/* Desktop bar */}
        <div className="mx-auto hidden max-w-7xl items-center justify-between px-6 lg:flex lg:px-10">
          <Link href="/" className="flex shrink-0 items-center py-4" aria-label="Eklipse Magazine — home">
            <Image src={LOGO_BLACK} alt="Eklipse Magazine" width={180} height={48} priority className="h-10 w-auto" />
          </Link>
          <nav aria-label="Sections" className="flex items-center gap-8">
            {NAV_LINKS.map((l) => {
              const cat = getLiveCategory(l.slug);
              return (
                <Link
                  key={l.slug}
                  href={l.href}
                  className="link-sweep text-xs font-semibold uppercase tracking-[0.2em] text-ink"
                >
                  {cat ? categoryName(cat, lang) : l.slug}
                </Link>
              );
            })}
          </nav>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label={t("search")}
              className="text-ink transition-colors hover:text-accent"
            >
              <Search size={18} strokeWidth={1.75} />
            </button>
            <LangToggle />
          </div>
        </div>

        {/* Mobile bar: hamburger LEFT, logo CENTRE, search RIGHT */}
        <div className="mx-auto grid max-w-7xl grid-cols-[1fr_auto_1fr] items-center px-4 lg:hidden">
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label={t("menu")}
            aria-expanded={menuOpen}
            className="justify-self-start py-3 text-ink"
          >
            <Menu size={22} strokeWidth={1.75} />
          </button>
          <Link href="/" className="flex items-center py-3" aria-label="Eklipse Magazine — home">
            <Image src={LOGO_BLACK} alt="Eklipse Magazine" width={150} height={40} priority className="h-8 w-auto" />
          </Link>
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label={t("search")}
            className="justify-self-end py-3 text-ink"
          >
            <Search size={20} strokeWidth={1.75} />
          </button>
        </div>
      </header>

      {/* Off-canvas mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="fixed inset-0 z-50 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div
              className="absolute inset-0 bg-ink/40"
              onClick={closeMenu}
              aria-hidden="true"
            />
            <motion.nav
              aria-label="Menu"
              className="absolute top-0 left-0 flex h-full w-[86%] max-w-sm flex-col bg-paper px-8 py-6"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.3, ease: [0.32, 0.72, 0, 1] }}
            >
              <div className="flex items-center justify-between">
                <Image src={LOGO_BLACK} alt="Eklipse Magazine" width={140} height={38} className="h-8 w-auto" />
                <button
                  type="button"
                  onClick={closeMenu}
                  aria-label={t("close")}
                  className="text-ink"
                >
                  <X size={22} strokeWidth={1.75} />
                </button>
              </div>
              <div className="mt-10 flex flex-col gap-1">
                {menuLinks.map((l, i) => (
                  <motion.div
                    key={l.href}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.08 + i * 0.05, duration: 0.3 }}
                  >
                    <Link
                      href={l.href}
                      onClick={closeMenu}
                      className="flex items-baseline gap-3 border-b border-hairline py-4 font-serif text-2xl font-bold text-ink"
                    >
                      {l.num && (
                        <span className="font-sans text-xs font-semibold tracking-[0.2em] text-accent">
                          {l.num}
                        </span>
                      )}
                      {l.label}
                    </Link>
                  </motion.div>
                ))}
              </div>
              <div className="mt-auto flex flex-col gap-5 pt-8">
                <LangToggle inMenu />
                <button
                  type="button"
                  onClick={toggle}
                  className="text-left text-sm text-muted underline underline-offset-4 hover:text-ink"
                >
                  {reduced ? t("restoreMotion") : t("reduceMotion")}
                </button>
              </div>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>

      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        index={searchIndex}
      />
    </>
  );
}
