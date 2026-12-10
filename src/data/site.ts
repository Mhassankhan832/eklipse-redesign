// Single site config — the magicuidesign / Naresh-Khatri pattern:
// one file owns nav, categories, socials and featured editorial order.
export const SITE_URL = "https://eklipsemagazine.fr";
export const SITE_NAME = "Eklipse Magazine";
export const CONTACT_EMAIL = "info@eklipsemagazine.fr";
export const AUTHOR_NAME = "Khim Asriel";

/** The 7 real client blogs (December 2026), in editorial order. */
export const FEATURED_SLUGS = [
  "dior-fall-2027-trinity-college",
  "bacha-coffee-galeries-lafayette",
  "golden-globes-2027-nommes",
  "our-habitas-ras-abrouq-qatar",
  "sybil-connolly-dior-de-dublin",
  "dune-3-dernier-volet",
  "waldorf-astoria-rabat",
] as const;

export const HERO_SLUG = "dior-fall-2027-trinity-college";

/** English renderings of the 7 featured headlines (titles themselves stay French in FR mode). */
export const FEATURED_TITLE_EN: Record<string, string> = {
  "dior-fall-2027-trinity-college":
    "At Dior, a tribute to Ireland at the heart of Trinity College",
  "bacha-coffee-galeries-lafayette":
    "Bacha Coffee opens a new Maison de Café at Galeries Lafayette Haussmann",
  "golden-globes-2027-nommes":
    "Golden Globes 2027: “Club Kid”, “Obsession”, “The Debut”… who are the nominees?",
  "our-habitas-ras-abrouq-qatar":
    "Our Habitas Ras Abrouq, a travel journal in the Qatar desert",
  "sybil-connolly-dior-de-dublin":
    "Who was Sybil Connolly, the “Dior of Dublin” who inspired the Dior show?",
  "dune-3-dernier-volet":
    "“Dune 3”: everything to know about the final chapter with Zendaya and Timothée Chalamet",
  "waldorf-astoria-rabat":
    "Waldorf Astoria Rabat, at the pinnacle of Moroccan luxury",
};

export type LiveCategorySlug = "beaute" | "gastronomie" | "lifestyle" | "in-out";

export interface LiveCategory {
  slug: LiveCategorySlug;
  nameFr: string;
  nameEn: string;
  introFr: string;
  introEn: string;
}

/**
 * Provisional 16 → 4 mapping (from the v1 backup, reference only).
 * The owner has NOT yet decided the live reassignment.
 * Rules: featured blogs map by topic; Beauty demo posts -> Beauté;
 * Fashion / Fashion Week / Mode -> In&Out; Culture / Voyage / Traveling /
 * Lifestyle / Motherhood -> Lifestyle; Cooking / Food -> Gastronomie.
 * "Popular" is a tag-like bucket, filed under the post's other category.
 */
export const LIVE_CATEGORIES: LiveCategory[] = [
  {
    slug: "beaute",
    nameFr: "Beauté",
    nameEn: "Beauty",
    introFr:
      "Soins, maquillage et rituels beauté — les histoires du monde de la beauté.",
    introEn: "Skincare, makeup and beauty rituals — stories from the world of beauty.",
  },
  {
    slug: "gastronomie",
    nameFr: "Gastronomie",
    nameEn: "Gourmet",
    introFr:
      "Adresses, recettes et tables d’exception — les histoires du monde de la gastronomie.",
    introEn: "Addresses, recipes and exceptional tables — stories from the world of food.",
  },
  {
    slug: "lifestyle",
    nameFr: "Lifestyle",
    nameEn: "Lifestyle",
    introFr:
      "Voyages, hôtels et art de vivre — les histoires du monde du lifestyle.",
    introEn: "Travel, hotels and the art of living — stories from the world of lifestyle.",
  },
  {
    slug: "in-out",
    nameFr: "In&Out",
    nameEn: "In&Out",
    introFr:
      "Défilés, cinéma et culture — les histoires du monde de la mode et de la culture.",
    introEn: "Runways, cinema and culture — stories from the world of fashion and culture.",
  },
];

export const TOTAL_POSTS = 56;

/** Real post counts per live category (16 → 4 mapping, computed from content). */
export const CATEGORY_COUNTS: Record<LiveCategorySlug, number> = {
  beaute: 7,
  gastronomie: 6,
  lifestyle: 31,
  "in-out": 12,
};

export const NAV_LINKS = [
  { href: "/category/beaute/", slug: "beaute" as const },
  { href: "/category/gastronomie/", slug: "gastronomie" as const },
  { href: "/category/lifestyle/", slug: "lifestyle" as const },
  { href: "/category/in-out/", slug: "in-out" as const },
] as const;

export const STATIC_PAGES = [
  { slug: "about", href: "/about/" },
  { slug: "collaborations", href: "/collaborations/" },
  { slug: "contact", href: "/contact/" },
  { slug: "privacy-policy", href: "/privacy-policy/" },
  { slug: "blog", href: "/blog/" },
  { slug: "authors", href: "/authors/" },
] as const;
