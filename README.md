# Eklipse Magazine — v2 Redesign

Fresh Next.js rebuild of [eklipsemagazine.fr](https://eklipsemagazine.fr/).
**The live WordPress site is never touched. Nothing here is deployed.**

v1 was rejected by the owner (looked like the old site: no animation, no 3D,
no repo used) and is archived at `../eklipse-redesign-v1/` — reference only.
This project reuses **only** v1's content (`content/*.json`,
`public/images/`, logos, favicon). No v1 components, CSS, or design files.

Design direction: see [`DESIGN_SYSTEM.md`](DESIGN_SYSTEM.md) — black/white
editorial base + one oxblood accent (`#6B0F1A`), Playfair Display + Inter
(self-hosted via Fontsource), GSAP ScrollTrigger choreography, Lenis smooth
scroll, 3D eclipse-disc hero (R3F). **No gold.**

## Stack

Next.js 16.5.1 (App Router, Turbopack) · React 19 · TypeScript · Tailwind CSS
v4 · GSAP + `@gsap/react` · Motion · Lenis · Three.js + R3F + drei ·
shadcn/ui (base-nova) · lucide-react · `@tailwindcss/typography`

Skills consulted during the build (in `.agents/skills/`):
`gsap-scrolltrigger` + `gsap-performance` before writing scroll
choreography, `accessible-animation` for the reduced-motion tiers,
`60fps-animation` for the transform/opacity-only rule.

## Install / run / build

```bash
# Node v24.22.1 is NOT on the default PATH in this environment:
export PATH="/home/hatch/workspace/dev-workspace/tools/code-server/lib:$PATH"
node --version   # must print v24.22.1

npm install
npm run dev     # http://localhost:3000
npm run build   # production build (uses NODE_OPTIONS below if memory is tight)
npm start       # serve the production build
```

Build with more memory if needed:

```bash
NODE_OPTIONS=--max-old-space-size=4096 npm run build
```

> `/tmp` is a 512 MB tmpfs — never put `node_modules` or build output there.

## Architecture (v2)

```
src/app/                  App Router pages (all static except the 2 APIs)
  layout.tsx              Metadata, JSON-LD (Organization + WebSite), providers
  page.tsx                Homepage: hero, marquee, bento, categories, latest, newsletter
  [slug]/page.tsx         Article pages (56, generateStaticParams)
  category/[slug]/page.tsx  4 category pages (beaute, gastronomie, lifestyle, in-out)
  search/                 Real client-side search (accent-insensitive)
  blog/ about/ collaborations/ contact/ privacy-policy/ authors/
  api/newsletter/route.ts Append subscriber to data/subscribers.json
  api/contact/route.ts    Append message to data/messages.json (no email sent)
  sitemap.ts robots.ts    All real URLs (68 <loc> entries in sitemap.xml)
src/components/
  providers/smooth-scroll.tsx  Lenis + ScrollTrigger sync (Txemalon pattern)
  hero/eclipse-disc.tsx   R3F eclipse disc: sun + moon + oxblood corona
  hero/hero.tsx           GSAP kinetic headline, magnetic CTA, scrub-driven disc
  home/marquee.tsx        Headline ticker (40 s, pauses on hover, aria-hidden)
  home/bento.tsx          Spotlight + tilt bento grid (magicuidesign pattern)
  home/category-sections.tsx  4 sections with real counts
  home/latest-stories.tsx Load-more (8 at a time)
  home/newsletter.tsx     Validated form -> /api/newsletter
  article/article-body.tsx  Sanitised WP HTML; scrolly vs plain body
  article/scrolly.tsx     scrollama step semantics via GSAP ScrollTrigger
  article/toc.tsx         Sticky TOC, active-heading highlight (IO)
  article/progress-bar.tsx  GSAP scrub reading progress (scaleX only)
  article/article-card.tsx  Shared card (next/image, local images only)
  chrome/header.tsx footer.tsx  Real logo, EN/FR toggle, mobile menu, motion toggle
  ui/reveal.tsx           IO-based reveal (Txemalon pattern)
src/lib/
  content.ts              Typed pipeline (timlrx pattern): posts/pages, related,
                          prev/next, headings, pull quotes, sanitising
  post-utils.ts           Pure helpers with NO content/*.json import, so client
                          components can use them without bundling 56 articles
  lang.tsx                EN/FR context (default FR, localStorage)
  motion.tsx              Reduced-motion tiers (single hook + provider)
src/data/
  site.ts                 Single config (magicuidesign / Naresh-Khatri pattern):
                          nav, live categories, featured slugs, counts
  featured.ts             The 7 featured posts, summary fields only
content/                  posts.json (56), categories.json, pages.json (13) — WP export, read-only
public/images/            63 local featured images (7 with -full variants)
data/                     subscribers.json, messages.json (local stores, git-ignored)
DESIGN_SYSTEM.md          v2 design system — read before changing anything
```

### Reference-repo patterns — where each one lands (verifiable)

| Pattern | Source repo | File |
|---|---|---|
| Typed content pipeline + per-type layouts + SEO plumbing | `timlrx/tailwind-nextjs-starter-blog` | `src/lib/content.ts`, article/category layouts, `generateMetadata` |
| Single-config content file + bento grid + animated cards | `magicuidesign/portfolio` | `src/data/site.ts`, `src/components/home/bento.tsx` |
| Scrollytelling step model (`onStepEnter`, progress 0–1, sticky graphic) | `russellsamora/scrollama` | `src/components/article/scrolly.tsx` — **GSAP ScrollTrigger, not the scrollama package** |
| One interactive 3D centrepiece; GSAP-scroll + Motion-micro split; Lenis | `Naresh-Khatri/3d-portfolio` | `src/components/hero/eclipse-disc.tsx`, `src/components/hero/hero.tsx`, `src/data/site.ts` |
| R3F + drei + Tailwind v4 on Next 16; Lenis wrapper; IO reveals; scroll progress; security headers | `Txemalon/3d-portfolio` | `src/components/providers/smooth-scroll.tsx`, `src/components/ui/reveal.tsx`, `src/components/article/progress-bar.tsx`, `next.config.ts` headers |

### Animation ownership (DESIGN_SYSTEM §11.1)

- **Lenis** — all scrolling; synced to ScrollTrigger (`lenis.on('scroll',
  ScrollTrigger.update)` + `gsap.ticker`); disabled under
  `prefers-reduced-motion` or the footer toggle.
- **GSAP + ScrollTrigger** — hero disc scrub, headline reveal, bento stagger,
  scrolly steps, reading progress. `useGSAP` + `gsap.context` cleanup.
- **Motion** — micro-interactions only: mobile menu, magnetic CTA, card tilt.
- **Three.js / R3F / drei** — the eclipse disc only, lazy via
  `next/dynamic(..., { ssr: false })`, with a static CSS-disc fallback.

### EN/FR

Default French. The toggle (header, persisted in `localStorage`) switches
nav, headings, kickers, buttons, newsletter/contact copy, and the 7 featured
headlines (English renderings in `src/data/site.ts` `FEATURED_TITLE_EN`).
Article titles and bodies stay in their original language — they are the
content, not UI. Category names: Beauté/Beauty, Gastronomie/Gourmet,
Lifestyle, In&Out (no spaces, both languages).

### Categories — the 16 → 4 mapping (provisional, owner unconfirmed)

From the v1 backup (`../eklipse-redesign-v1/src/lib/categories.ts`,
reference only): Beauty → Beauté (7 posts), Cooking/Food → Gastronomie (6),
Culture/Voyage/Traveling/Lifestyle/Motherhood → Lifestyle (31),
Fashion/Fashion Week/Mode → In&Out (12). The 7 featured blogs map by topic
(Bacha → Gastronomie; Dior + Sybil Connolly → In&Out; Golden Globes, Dune 3,
Our Habitas, Waldorf → Lifestyle). "Popular" is a tag-like bucket, filed
under the post's other category.

### Content notes / known debts

- Article bodies are WP HTML: sanitised (scripts/iframes/forms/event
  handlers stripped), in-body `<img>` sources rewritten to local
  `public/images/` files by basename when a match exists. ~200 in-body
  images still hotlink the live site where no local file exists — a known
  v1 leftover, not reintroduced by v2.
- The WP export uses **`<h3>` for section headings — no post has an
  `<h2>`**. The TOC and the scrolly splitter therefore use the dominant
  heading level (h2 when present, else h3). Articles with no headings get
  no TOC column — the body is never squeezed into a narrow column.
- Pull quotes come **only** from real `<blockquote>`s in the content.
- The Dior article keeps the scaffold fix: gallery figures removed, a
  single `Crédits : Getty Images` in the cover figcaption.
- Authors page lists **Khim Asriel only** — the real author of all 56
  articles. The old WP authors page listed demo authors; it is not
  reproduced.
- Contact form states plainly that messages are stored on site and **no
  email is sent automatically**. Newsletter likewise stores locally only.

## How to add an article

1. Add the post object to `content/posts.json` (same shape as the others:
   `id, slug, title, excerpt, content, date, modified, categories,
   featuredImage, author, link`). Keep the slug stable and unique.
2. Drop its featured image into `public/images/<slug>.jpeg` (and
   `<slug>-full.jpeg` for the large variant, if you have one), then add the
   entry to `src/lib/image-map.ts` (or regenerate it from `public/images/`).
3. If the post is one of the 7 featured, add its summary to
   `src/data/featured.ts` and its English title to `FEATURED_TITLE_EN` in
   `src/data/site.ts`.
4. If the body HTML references remote images, download them into
   `public/images/` and rewrite the `src` to the local path — do not ship
   hotlinks to the live site.
5. French first: title/excerpt in French; dates in ISO format.
6. Verify: `npm run build` must exit 0, and the article must render at
   1440 / 768 / 390 px with no overflow and no console errors.

## Deploy notes

- **Nothing is deployed.** The live WordPress site is never touched.
- The app is fully static except `/api/newsletter` and `/api/contact`
  (Node runtime, file-backed `data/*.json`). On a serverless host those
  JSON files are ephemeral — move them to a real store (DB / KV) before
  any production deploy, or the newsletter/contact stores will reset.
- `next.config.ts` sets `trailingSlash: true` (canonicals end with `/`)
  and security headers (`X-Content-Type-Options`, `Referrer-Policy`,
  `X-Frame-Options: DENY`, `Permissions-Policy`).
- Images are local `next/image` assets; no remote image domains are
  configured. If in-body hotlinks are ever downloaded locally, no config
  change is needed.
- Fonts are bundled via Fontsource — no Google Fonts CDN.

## Current state

- [x] Scaffold (Next 16.5 + TS + Tailwind v4), deps + shadcn installed
- [x] Content copied from v1; Dior article nits fixed
- [x] **v2 complete build** — hero (3D eclipse disc), marquee, bento,
      4 category pages, 56 article pages, search, About/Collaborations/
      Contact/Privacy/Blog/Authors, EN/FR toggle, sitemap + robots,
      newsletter + contact APIs
- [x] `npm run build` exit 0 — 77 static pages; all routes curl-verified 200
      (home, 4 categories, 6 articles incl. Dior, search, about, contact,
      blog, authors, collaborations, privacy, sitemap.xml, robots.txt);
      unknown slugs return 404; newsletter + contact APIs verified writing
      to `data/*.json`
- [ ] Motion QA (screen recording, not screenshots) — QA agent
- [ ] Reduced-motion tier 1 verified with the OS setting on — QA agent
- [ ] 1440 / 768 / 390 px screenshot + overflow check — QA agent

**Content fixes applied in this scaffold** (to the copy in `content/`, never
to the v1 backup): in the Dior article (`dior-fall-2027-trinity-college`) the
two gallery `<figure>`s whose images only existed as remote hotlinks
(`18339279.jpeg`, `262039.jpeg`, alt text ending `.webp`) were removed, and
`Crédits : Getty Images` was deduped from 3 occurrences to 1 (kept in the
cover figcaption).
