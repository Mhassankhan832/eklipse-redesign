"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Search, X } from "lucide-react";
import { useLang, useT } from "@/lib/lang";
import {
  fold,
  formatDate,
  liveCategoryNames,
  mapPostToLiveCategory,
  plainText,
  type PostSummary,
} from "@/lib/post-utils";
import { categoryName, getLiveCategory } from "@/lib/content";

/**
 * Search popup — small centred overlay on the SAME page. The header search
 * icon never navigates anywhere. Live accent-insensitive results over all
 * 56 posts, top 6; Enter / click goes to the article.
 */
export function SearchModal({
  open,
  onClose,
  index,
}: {
  open: boolean;
  onClose: () => void;
  index: PostSummary[];
}) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const lang = useLang();
  const t = useT();

  const results = useMemo(() => {
    const q = fold(query.trim());
    if (!q) return [];
    return index
      .filter((p) => {
        const hay = fold(
          `${plainText(p.title)} ${plainText(p.excerpt)} ${liveCategoryNames(p)}`,
        );
        return q.split(/\s+/).every((w) => hay.includes(w));
      })
      .slice(0, 6);
  }, [query, index]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActive(0);
      const id = window.setTimeout(() => inputRef.current?.focus(), 60);
      return () => window.clearTimeout(id);
    }
  }, [open ]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const go = (slug: string) => {
    onClose();
    router.push(`/${slug}/`);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
        >
          <div
            className="absolute inset-0 bg-ink/40"
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={t("searchTitle")}
            className="relative w-full max-w-lg border border-hairline bg-paper shadow-[0_24px_64px_-16px_rgba(28,32,36,0.25)]"
            initial={{ opacity: 0, scale: 0.97, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            <div className="flex items-center gap-3 border-b border-hairline px-5 py-4">
              <Search size={18} className="shrink-0 text-muted" />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActive(0);
                }}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") {
                    e.preventDefault();
                    setActive((a) => Math.min(a + 1, results.length - 1));
                  } else if (e.key === "ArrowUp") {
                    e.preventDefault();
                    setActive((a) => Math.max(a - 1, 0));
                  } else if (e.key === "Enter" && results[active]) {
                    go(results[active].slug);
                  }
                }}
                placeholder={t("searchPlaceholder")}
                aria-label={t("searchTitle")}
                className="w-full bg-transparent text-base text-ink outline-none placeholder:text-muted"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label={t("close")}
                className="shrink-0 text-muted hover:text-ink"
              >
                <X size={18} />
              </button>
            </div>
            <div className="max-h-[50vh] overflow-y-auto">
              {query.trim() === "" ? (
                <p className="px-5 py-4 text-sm text-muted">{t("searchHint")}</p>
              ) : results.length === 0 ? (
                <p className="px-5 py-4 text-sm text-muted">{t("searchEmpty")}</p>
              ) : (
                <ul>
                  {results.map((p, i) => {
                    const cat = getLiveCategory(mapPostToLiveCategory(p));
                    return (
                      <li key={p.slug}>
                        <Link
                          href={`/${p.slug}/`}
                          onClick={onClose}
                          onMouseEnter={() => setActive(i)}
                          className={`block px-5 py-3.5 ${
                            i === active ? "bg-accent-soft" : ""
                          }`}
                        >
                          <span className="block text-xs font-semibold uppercase tracking-[0.18em] text-accent">
                            {cat ? categoryName(cat, lang) : ""}
                            <span className="mx-2 font-normal normal-case tracking-normal text-muted">—</span>
                            <span className="font-normal normal-case tracking-normal text-muted">
                              {formatDate(p.date, lang)}
                            </span>
                          </span>
                          <span className="mt-1 block font-serif text-lg leading-snug font-bold text-ink">
                            {plainText(p.title)}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
            {results.length > 0 && (
              <p className="border-t border-hairline px-5 py-2.5 text-xs text-muted">
                {results.length} {t("searchResults")}
              </p>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
