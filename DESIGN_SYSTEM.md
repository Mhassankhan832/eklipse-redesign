# EKLIPSE Magazine — Design System v3

Light, professional, editorial. Radix Colors 3.0.0, light mode only.
Full research: `RESEARCH-CASE-STUDY-v3.md` (§1 site study, §2 repos,
§3 design system). Palette research: `RESEARCH-v3.md`.

## 1. Palette — Radix deep teal on cool paper

One accent only. No red, no oxblood, no gold, no purple, no gradients,
no glassmorphism, no blobs, no black hero.

| Token | Role | Hex | Radix step | Contrast (WCAG 2.1, script-verified) |
|---|---|---|---|---|
| `--paper` | Page background | `#FCFCFD` | Slate 1 | — |
| `--surface` | Subtle background (cards, alt rows) | `#F9F9FB` | Slate 2 | — |
| `--ink` | Headlines, body text | `#1C2024` | Slate 12 | 15.98:1 on paper |
| `--muted` | Secondary text, dates, bylines, captions | `#60646C` | Slate 11 | 5.79:1 on paper |
| `--hairline` | Borders, hairline rules, dividers | `#D9D9E0` | Slate 6 | — |
| `--accent` | Links, eyebrows, kickers, accent text | `#0D3D38` | Teal 12 | 11.76:1 on paper |
| `--accent-solid` | Primary button fill (white text) | `#0D3D38` | Teal 12 | 12.06:1 (white on it) |
| `--accent-strong` | Hover fill (white text) | `#008573` | Teal 11 | 4.56:1 (white on it; thin margin — hover labels stay white, bold or ≥16px) |
| `--accent-soft` | Tinted surface (callouts, tags, newsletter) | `#F3FBF9` | Teal 2 | accent on it 11.47:1 |

Non-text accents (borders/focus rings only): Teal 8 `#53B9AB`, Teal 7
`#83CDC1`, Teal 3 `#E0F8F3`.

**BANNED:** Teal 9 `#12A594` (white on it 3.07:1) and Teal 10 `#0D9B8A`
(3.46:1) as fills; Teal 11 `#008573` as text on paper (4.45:1, FAIL — hover
fill only). No pure `#000/#FFF` as page colours.

## 2. Typography

- Display: **Playfair Display Variable** (serif) — hero H1, section H2,
  card H3, drop cap, pull quotes.
- Sans: **Inter Variable** — body, meta, nav, buttons.
- Scale: hero H1 `clamp(2.75rem, 6vw, 4.75rem)/1.05` · section H2
  `1.875–2.25rem/1.15` · card H3 `1.25rem` (1.5rem large) · kicker
  `0.75rem/0.25em` uppercase accent · body `1.0625rem/1.75` · meta
  `0.8125rem` muted · nav `0.75rem/0.2em` uppercase.
- Article body: centred `max-w-[68ch]`, drop cap (Playfair 3.2em, accent),
  pull quote from a real `<blockquote>` only.

## 3. Spacing & grid

Max width `max-w-7xl` (80rem), page padding `px-6 lg:px-10`; section
padding `py-20 lg:py-24` (latest `lg:py-32`); grid gaps `gap-8`; card
images 3:2 standard, 16:10 large; hairline `border-hairline` between
sections; sharp corners on images (no radius). Breakpoints verified:
390 / 768 / 1440.

## 4. Components

- **Header** (`src/components/chrome/header.tsx`): desktop logo LEFT /
  nav CENTRE / search + small EN/FR text RIGHT; mobile hamburger LEFT /
  logo CENTRE / search RIGHT; EN/FR inside the off-canvas menu only.
- **Search modal** (`src/components/chrome/search-modal.tsx`): small
  centred overlay, live accent-insensitive results (slim index —
  titles/excerpts/categories; full text on `/search/`), Esc / close /
  click-outside.
- **Hero** (`src/components/hero/hero.tsx`): cover-story hero — kicker,
  kinetic serif headline, deck, CTA, large Dior image with parallax,
  "À la une" numbered right rail. No 3D, no disc, no black block.
- **Marquee** (`src/components/home/marquee.tsx`): headline ticker (40s)
  + ghost-word band (60s), pause on hover. Magic UI marquee pattern.
- **Beams** (`src/components/home/beams.tsx`): hairline + travelling teal
  dot. Aceternity animated-beam pattern, light form.
- **Bento** (`src/components/home/bento.tsx`): 12-col featured grid with
  Aceternity spotlight-border cards + follow-spot + Motion tilt.
- **Category bands** (`src/components/home/category-sections.tsx`):
  numbered 01–04, alternating paper/surface, featured + 2 stories each.
- **Latest** (`src/components/home/latest-stories.tsx`): numbered river,
  Motion `layoutId` category tabs, Load More 8.
- **Article** (`src/app/[slug]/page.tsx`): title → meta → summary → body
  → image FULL-WIDTH BELOW body → related → prev/next. No TOC, no sticky.
- **Newsletter** (`src/components/home/newsletter.tsx`): light
  accent-soft band, real POST to `/api/newsletter` → `data/subscribers.json`.

## 5. Motion

Transform/opacity only (gsap-performance skill). GSAP ScrollTrigger owns
scroll (kinetic headline, parallax, staggered reveals, progress bar);
Motion owns micro-interactions (menu, modal, layoutId tabs, tilt);
Lenis smooth scroll synced to ScrollTrigger; IO `Reveal` for section
reveals. Full inventory: `RESEARCH-CASE-STUDY-v3.md` §5 (25 items).
Reduced motion: tiered (accessible-animation skill) — parallax/marquee/
Lenis/kinetic words go static; reveals become ≤200ms fades; colour/focus
kept. User toggle in footer + off-canvas menu (`src/lib/motion.tsx`).

## 6. Content & SEO

- Content source: `content/posts.json` (56 posts, NEVER edited),
  `content/categories.json`, `content/pages.json`. Typed pipeline:
  `src/lib/content.ts` + `src/lib/post-utils.ts` (timlrx pattern).
- 16 → 4 live categories: Beauté 7, Gastronomie 6, Lifestyle 31,
  In&Out 12 (`mapPostToLiveCategory`).
- 7 featured posts, editorial order (`src/data/site.ts`, `src/data/featured.ts`).
- Sitemap WITHOUT `/blog` (`src/app/sitemap.ts`); canonicals + Org/WebSite/
  Article/Breadcrumb JSON-LD; `robots.ts`.
- Images: local `public/images/` by default; remote mode
  (`NEXT_PUBLIC_IMAGE_MODE=remote`) serves from eklipsemagazine.fr media
  library, except Waldorf → Pexels CDN (see §7).
- Waldorf alt overridden in code (`src/lib/alt-overrides.ts`) — posts.json
  still carries the old Marrakesh-pool alt.

## 7. Waldorf Astoria Rabat — image replacement

- Photo: Mohammed VI Tower, Rabat — Pexels photo 25490487, photographer
  Diego F. Parra, Pexels License (free commercial use, credit recommended).
- CDN: `https://images.pexels.com/photos/25490487/pexels-photo-25490487/free-photo-of-mohammed-vi-tower.jpeg?auto=compress&cs=tinysrgb&w=1600`
- Local files replaced in place: `public/images/waldorf-astoria-rabat.jpeg`
  (768×1159) + `-full.jpeg` (1600×2397).
- Remote map: `src/lib/image-map-remote.ts` Waldorf entry → Pexels CDN.
- Alt (code override): "The Mohammed VI Tower in Rabat, home of the
  Waldorf Astoria Rabat-Salé."

## 8. What changed vs v2 (owner's list)

1. Waldorf pool → tower photo (above). 2. Eclipse 3D hero deleted;
   cover-story hero. 3. EN/FR small text, no boxes. 4. Search = popup,
   not a page. 5. Mobile header hamburger-left / logo-centre / search-right;
   EN/FR inside menu only. 6. Black+red → Radix deep teal on paper.
   7. `/blog` deleted (404; removed from nav, footer, sitemap).
   8. Category pages redesigned (hero band + uniform grid).
   9. Article: image below content, no TOC/sticky/scrolly.
   10. Homepage rebuilt (hero → ticker → beam → bento → category bands →
   latest river → newsletter). 11. Rich motion throughout (§5).
   v2 failures fixed: no WebGL dependency (page works without it), no empty
   alts (alt fallback + override), Dior credits line once (caption from
   post data, not body HTML).

## 9. Architecture

```
src/
  app/            layout, page (home), [slug] (article), category/[slug],
                  search (route only), about, authors, collaborations,
                  contact, privacy-policy, api/{newsletter,contact},
                  sitemap.ts, robots.ts, globals.css
  components/     chrome (header, footer, search-modal), hero, home
                  (marquee, beams, bento, category-sections,
                  latest-stories, newsletter), article (article-body,
                  article-card, progress-bar), providers (smooth-scroll),
                  ui (reveal)
  lib/            content.ts, post-utils.ts, lang.tsx, motion.tsx,
                  assets.ts, image-map.ts, image-map-remote.ts,
                  alt-overrides.ts
  data/           site.ts (single config), featured.ts
content/          posts.json (56), categories.json, pages.json (13)
public/images/    63 files (local mode)
data/             subscribers.json, messages.json (real local stores)
```

No `three`, `@react-three/fiber`, `@react-three/drei`, `@types/three`.
Deps: next 16.5.1, react 19.3.1, gsap 3.15.1, @gsap/react 2.1.2,
motion 15.0.2, lenis 1.3.30, lucide-react, Playfair + Inter variable
fonts, tailwindcss 4, @tailwindcss/typography.
