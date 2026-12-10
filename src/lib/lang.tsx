"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type Lang = "fr" | "en";

const STRINGS: Record<string, { fr: string; en: string }> = {
  tagline: {
    fr: "Beauté · Gastronomie · Lifestyle · In&Out",
    en: "Beauty · Gourmet · Lifestyle · In&Out",
  },
  search: { fr: "Rechercher", en: "Search" },
  menu: { fr: "Menu", en: "Menu" },
  close: { fr: "Fermer", en: "Close" },
  home: { fr: "Accueil", en: "Home" },
  blog: { fr: "Blog", en: "Blog" },
  about: { fr: "À propos", en: "About" },
  collaborations: { fr: "Collaborations", en: "Collaborations" },
  contact: { fr: "Contact", en: "Contact" },
  privacy: { fr: "Politique de confidentialité", en: "Privacy Policy" },
  authors: { fr: "Auteurs", en: "Authors" },
  featured: { fr: "À la une", en: "Featured" },
  latest: { fr: "Derniers articles", en: "Latest stories" },
  readMore: { fr: "Lire la suite", en: "Read more" },
  readArticle: { fr: "Lire l’article", en: "Read the article" },
  loadMore: { fr: "Charger plus", en: "Load more" },
  articlesCount: { fr: "articles", en: "articles" },
  minRead: { fr: "min de lecture", en: "min read" },
  byAuthor: { fr: "Par", en: "By" },
  related: { fr: "À lire aussi", en: "Read next" },
  prevArticle: { fr: "Article précédent", en: "Previous article" },
  nextArticle: { fr: "Article suivant", en: "Next article" },
  contents: { fr: "Sommaire", en: "Contents" },
  newsletterTitle: { fr: "La lettre d’Eklipse", en: "The Eklipse letter" },
  newsletterText: {
    fr: "Une sélection soignée, une fois par semaine. Ni bruit, ni spam.",
    en: "A curated selection, once a week. No noise, no spam.",
  },
  newsletterPlaceholder: { fr: "Votre adresse e-mail", en: "Your email address" },
  subscribe: { fr: "S’abonner", en: "Subscribe" },
  subscribed: {
    fr: "Merci — vous êtes bien inscrit(e) à la lettre d’Eklipse.",
    en: "Thank you — you are subscribed to the Eklipse letter.",
  },
  newsletterError: {
    fr: "Cette adresse e-mail ne semble pas valide.",
    en: "That email address does not look valid.",
  },
  searchTitle: { fr: "Recherche", en: "Search" },
  searchPlaceholder: {
    fr: "Un lieu, un sujet, un nom…",
    en: "A place, a topic, a name…",
  },
  searchHint: {
    fr: "Recherche dans les 56 articles du magazine — insensible aux accents.",
    en: "Search across the magazine’s 56 articles — accent-insensitive.",
  },
  searchEmpty: {
    fr: "Aucun article ne correspond à cette recherche. Essayez un autre mot.",
    en: "No article matches that search. Try another word.",
  },
  searchResults: { fr: "résultat(s)", en: "result(s)" },
  contactNote: {
    fr: "Votre message est enregistré sur place — aucun e-mail n’est envoyé automatiquement. Nous lisons chaque message et répondons sous quelques jours ouvrés.",
    en: "Your message is stored on site — no email is sent automatically. We read every message and reply within a few working days.",
  },
  contactSent: {
    fr: "Merci — votre message a bien été enregistré. Nous vous répondrons sous quelques jours ouvrés.",
    en: "Thank you — your message has been saved. We will reply within a few working days.",
  },
  send: { fr: "Envoyer", en: "Send" },
  name: { fr: "Nom", en: "Name" },
  email: { fr: "E-mail", en: "Email" },
  message: { fr: "Message", en: "Message" },
  reduceMotion: { fr: "Réduire les animations", en: "Reduce animations" },
  restoreMotion: { fr: "Rétablir les animations", en: "Restore animations" },
  footerAbout: {
    fr: "Eklipse Magazine est un magazine en ligne consacré au voyage, à la culture, à la mode et à la gastronomie.",
    en: "Eklipse Magazine is an online magazine devoted to travel, culture, fashion and gastronomy.",
  },
  categories: { fr: "Rubriques", en: "Sections" },
  pages: { fr: "Pages", en: "Pages" },
  allArticles: { fr: "Tous les articles", en: "All articles" },
  backHome: { fr: "Retour à l’accueil", en: "Back to home" },
  heroKicker: {
    fr: "Dior — Automne 2027 · Trinity College, Dublin",
    en: "Dior — Fall 2027 · Trinity College, Dublin",
  },
  heroCta: { fr: "Lire le récit", en: "Read the story" },
  heroScroll: { fr: "Défiler", en: "Scroll" },
  eclipseAlt: {
    fr: "Éclipse — le disque noir traverse la page blanche",
    en: "Eclipse — the black disc crosses the white page",
  },
};

const LangContext = createContext<{ lang: Lang; setLang: (l: Lang) => void }>({
  lang: "fr",
  setLang: () => {},
});

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("fr");
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("eklipse-lang");
      if (saved === "en" || saved === "fr") setLangState(saved);
    } catch {
      /* storage unavailable — stay French */
    }
  }, []);
  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try {
      window.localStorage.setItem("eklipse-lang", l);
    } catch {
      /* ignore */
    }
    document.documentElement.lang = l;
  }, []);
  const value = useMemo(() => ({ lang, setLang }), [lang, setLang]);
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang(): Lang {
  return useContext(LangContext).lang;
}

export function useSetLang(): (l: Lang) => void {
  return useContext(LangContext).setLang;
}

/** UI string for the current language. */
export function useT(): (key: keyof typeof STRINGS) => string {
  const lang = useLang();
  return useCallback((key: keyof typeof STRINGS) => STRINGS[key][lang], [lang]);
}

export function tStatic(key: keyof typeof STRINGS, lang: Lang): string {
  return STRINGS[key][lang];
}
