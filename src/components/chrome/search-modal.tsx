"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Search as SearchIcon, X } from "lucide-react";
import { useLang, useT } from "@/lib/lang";
import { fold } from "@/lib/post-utils";
import { displayTitle } from "@/components/article/article-card";
import { formatDate, liveCategoryNames, mapPostToLiveCategory } from "@/lib/post-utils";
import type { PostSummary } from "@/lib/post-utils";

// v3 search — a SMALL POPUP/MODAL on the same page. The header search icon
// opens this overlay; it never navigates. Esc / close button / click-outside
// closes. Live accent-insensitive results over the slim search index
// (titles + excerpts + categories; full-text search lives on /search/).
export default function SearchModal({
  open,
  posts,
  onClose,
}: {
  open: boolean;
  posts: PostSummary[];
  onClose: () => void;
}) {
  const t = useT();
  const lang = useLang();
  const [q, setQ] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setQ("");
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  const results = useMemo(() => {
    const query = fold(q.trim());
    if (!query) return null;
    return posts
      .filter((p) => {
        const hay = fold(
          `${p.title} ${p.excerpt} ${p.categories.map((c) => c.name).join(" ")} ${liveCategoryNames(p)}`,
        );
        return query.split(/\s+/).every((w) => hay.includes(w));
      })
      .slice(0, 6);
  }, [q, posts]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[70] flex items-start justify-center bg-ink/40 px-4 pt-24"
          role="dialog"
          aria-modal="true"
          aria-label={t("searchTitle")}
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -8 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-lg border border-hairline bg-paper shadow-[0_24px_64px_-16px_rgba(13,61,56,0.35)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-hairline px-4">
              <SearchIcon className="size-5 shrink-0 text-muted" aria-hidden="true" />
              <label htmlFor="search-modal-input" className="sr-only">
                {t("searchPlaceholder")}
              </label>
              <input
                ref={inputRef}
                id="search-modal-input"
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={t("searchPlaceholder")}
                className="min-h-14 flex-1 bg-transparent text-base outline-none placeholder:text-muted"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label={t("close")}
                className="flex min-h-11 min-w-11 items-center justify-center text-muted transition-colors hover:text-accent"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="max-h-[50vh] overflow-y-auto p-2">
              {results === null ? (
                <p className="px-3 py-4 text-sm text-muted">{t("searchHint")}</p>
              ) : results.length === 0 ? (
                <p role="status" className="px-3 py-4 text-sm">
                  {t("searchEmpty")}
                </p>
              ) : (
                <ul role="listbox" aria-label={t("searchTitle")}>
                  {results.map((p) => (
                    <li key={p.slug}>
                      <Link
                        href={`/${p.slug}/`}
                        onClick={onClose}
                        className="group flex items-start gap-3 px-3 py-3 transition-colors hover:bg-accent-soft"
                      >
                        <span className="min-w-0">
                          <span className="font-display block truncate text-base leading-snug font-bold group-hover:text-accent">
                            {displayTitle(p, lang)}
                          </span>
                          <span className="mt-0.5 block text-xs text-muted">
                            {mapPostToLiveCategory(p) === "in-out"
                              ? "In&Out"
                              : mapPostToLiveCategory(p) === "beaute"
                                ? lang === "fr"
                                  ? "Beauté"
                                  : "Beauty"
                                : mapPostToLiveCategory(p) === "gastronomie"
                                  ? lang === "fr"
                                    ? "Gastronomie"
                                    : "Gourmet"
                                  : "Lifestyle"}{" "}
                            — {formatDate(p.date, lang)}
                          </span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <p className="border-t border-hairline px-4 py-3 text-xs text-muted">
              {results === null
                ? t("searchHint")
                : `${results.length} ${t("searchResults")}`}
              {" — "}
              <Link
                href={`/search/?q=${encodeURIComponent(q.trim())}`}
                onClick={onClose}
                className="font-semibold text-accent hover:underline"
              >
                {lang === "fr" ? "Voir tous les résultats" : "See all results"}
              </Link>
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
