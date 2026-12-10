# EKLIPSE Magazine v4

Next.js 16.5.1 + Tailwind v4 + TypeScript rebuild of Eklipse Magazine
(eklipsemagazine.fr) — light, professional, high-end editorial design on
Magic UI, Radix teal on cool paper. Research base: `RESEARCH-v3.md` and
`RESEARCH-CASE-STUDY-v3.md`. Design tokens: `DESIGN_SYSTEM.md`.

## Install / run / build

Node is **not** on the default PATH in this environment — prefix every
command with the Node v22 bin:

```bash
export PATH=~/workspace/tools/node-v22/bin:$PATH
npm install
npm run dev     # http://localhost:3107
npm run build   # production build (73 static pages)
npm start       # serve the production build on :3107
```

## Image modes

Featured images and logos resolve through `src/lib/post-utils.ts`
(`imageFor`) and `src/lib/assets.ts`, switching on
`NEXT_PUBLIC_IMAGE_MODE`:

| Mode | Env | Images come from |
|---|---|---|
| **local** (default) | unset / anything else | `public/images/` + `public/logo-*.png` (in the repo) |
| **remote** | `NEXT_PUBLIC_IMAGE_MODE=remote` | the live site's media library (`eklipsemagazine.fr/wp-content/uploads/…`); logos from the same library; the Waldorf photo from the Pexels CDN |

Remote mode exists so Vercel can deploy without binary assets in the repo.
The maps are generated, not hand-written:

- `src/lib/image-map.ts` — generated from `content/posts.json` +
  `public/images/` (generator: `/tmp/gen-maps.mjs`, kept out of the repo).
- `src/lib/image-map-remote.ts` — generated from `content/posts.json`
  `featuredImage` URLs, with the Waldorf entry replaced by the Pexels
  Mohammed VI Tower photo (see below).
- `src/data/featured.ts` — the 7 featured posts, summary fields only.

**Waldorf image:** the live file `20453463.jpeg` is a Marrakesh pool photo
— it is never used. In both modes the Waldorf entry points at the Pexels
photo of the Mohammed VI Tower
(`https://images.pexels.com/photos/25490487/pexels-photo-25490487/free-photo-of-mohammed-vi-tower.jpeg?auto=compress&cs=tinysrgb&w=1600`,
photographer Diego F. Parra, Pexels licence). Alt text is overridden in
code (`src/lib/alt-overrides.ts`); `content/posts.json` is never edited.
`next.config.ts` allows remote images from `eklipsemagazine.fr` and
`images.pexels.com`.

Build + verify remote mode before deploying:

```bash
NEXT_PUBLIC_IMAGE_MODE=remote npm run build
NEXT_PUBLIC_IMAGE_MODE=remote npm start
# homepage HTML must contain images.pexels.com and no "20453463"
```

## Magic UI

Components were installed for real with the shadcn registry CLI
(`npx shadcn@latest add @magicui/<slug>`, 13 components + shadcn `button`),
into `src/components/ui/`. See `DESIGN_SYSTEM.md` §4 for the full list,
where each renders, and the brand adaptations (the ScrollProgress purple
gradient and BentoCard neutrals were re-tokened at the source; `cn` lives
in `src/lib/utils.ts`). Do **not** use `npx @magicui/cli` — it does not
exist. Motion v12 (`motion/react`), never `framer-motion`. No Google Fonts
— fonts are self-hosted via Fontsource.

## Routes

- `/` — cover-story hero, headline ticker, featured bento, stats,
  4 category bands, latest river, newsletter.
- `/category/<beaute|gastronomie|lifestyle|in-out>/` — hero band, lead
  story, uniform 3-col grid, Load More 9.
- `/<article-slug>/` — 56 articles: kicker → H1 → lede → byline → body
  (drop cap + pull quote) → featured image full-width below the body →
  related → prev/next. Teal reading-progress bar.
- `/search/` — direct-link search page only (`noindex`); the header search
  icon opens a popup on the same page.
- `/about/`, `/collaborations/`, `/contact/`, `/privacy-policy/`,
  `/authors/` — real WordPress text from `content/pages.json`.
- `/sitemap.xml`, `/robots.txt`. **No `/blog/`** — the route, nav/footer
  links and sitemap entry are all deleted (404).
- `/api/newsletter`, `/api/contact` — write real JSON stores in `data/`
  (`subscribers.json`, `messages.json`); 200 only after a real write.

## Verify (as run for v4)

```bash
npm run build        # exit 0, 73 static pages
npm start            # :3107
node /tmp/route-check.mjs   # 70 routes: / + 4 categories + 5 static +
                            # /search/ + /sitemap.xml + /robots.txt +
                            # 56 articles = 200, /blog/ = 404
node qa-tools/qa-v4.mjs    # Playwright/Firefox screenshots
                            # 1440/768/390, incl. mobile menu + search popup
```

Screenshots: `qa-screenshots/v4/` (viewed before handoff).

## Deploy

This repo is build-only: **do not push to GitHub and do not deploy from
here** — the QA agent handles deploy after verification. Do not touch the
live WordPress site.
