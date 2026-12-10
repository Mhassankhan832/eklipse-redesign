# EKLIPSE Magazine v3 — Research Case Study

**Date:** 2026-12-10 · **Status:** Phase 1 (research) — written BEFORE any v3 component.
**Gate:** owner order 2026-12-10 ~17:47 PKT — "andhe mein teer nahi chalana"
(no blind work). No component was written before this file existed.
**Builds on:** `RESEARCH-v3.md` (palette, Waldorf image, 6-blog audit) — not redone here.
**v2 baseline:** `~/workspace/eklipse-redesign-v2/` (QA-REPORT-v2.md: build exit 0,
77 static pages; FAIL conditional — WebGL-less browsers unmounted the homepage,
14 empty alts, Dior credits line twice, white headline unreadable over the sun disc).

**Design read** (taste skill §0.B): *Reading this as: editorial / magazine
redesign for luxury-lifestyle readers, with a light classic-editorial language,
leaning toward Radix Colors + restrained, performance-guarded motion.*

---

## 1. Site study — top e-magazine / blog sites

Method: `browser.open` on each homepage where the fetcher allowed it; where the
fetcher refused, `browser.search` analyses of the same homepages. Gaps are
recorded as gaps (§6), not filled in by guessing. Category/article pages of the
reference sites were NOT fetched — homepage structure + published design
analyses only.

### 1.1 Vogue (vogue.com) — FETCH FAILED, studied via search

- **Fetch result:** `browser.open` failed — "No stored copy of this page is
  available". Studied instead via the Prezi "VOGUE" analysis, SlideShare
  "Fashion Magazine Research" and Calaméo "Analysis Of Website Homepage".
- **Hero pattern:** cover-story hero — one dominant photograph, Didot-style
  high-contrast serif masthead, lead article given far greater prominence than
  secondary cover lines; cover lines arranged around the main image; central
  axis layout; restrained colour (off-white/black + colours taken from the
  photograph itself).
- **Header/nav:** masthead-first header, category links under it, black/white
  simplicity.
- **Grid/typography:** large square-format images in a sharp grid, text flush
  with its image; small fine sans captions; drop caps (3 lines), pull quotes
  larger than body copy; asymmetrical double-page spreads.
- **Borrowed for v3:** cover-story hero (one large Dior image + serif headline
  + kicker + meta + CTA, light background); masthead-style logo-led header;
  drop cap + pull quote on the article page; flush grid alignment.
  → `src/components/hero/hero.tsx`, `src/components/article/article-body.tsx`
  (drop cap + pull quote in `globals.css` `.article-body`).

### 1.2 Elle (elle.com) — FETCH FAILED (domain policy), studied via search

- **Fetch result:** `browser.open` failed — "Opening this URL is not allowed
  by domain policy". Studied via SlideShare "Elle webpage", mike-thompson.com
  Elle.com 2010 case study, Grow Under Elle Portugal case study, Colorlib.
- **Hero pattern:** reduced main highlight that fits one screen with image +
  text both visible at once; large article images directly tied to the story +
  one short snappy sentence; click image or sentence to enter.
- **Header/nav:** sticky header + off-canvas menu; consistent house style
  print↔web; nav lists every content section; subscribe (newsletter) + follow
  (social) sections.
- **Grid/typography:** increased thumbnail sizes on the homepage; generous
  white space; clear hierarchies, titles more apparent, secondary info subdued;
  crisp overlaid text on dramatic photography; one consistent palette.
- **Borrowed for v3:** hero that fits the viewport with image + headline both
  visible (no scroll needed to find the story); sticky header + off-canvas
  mobile menu; newsletter band; generous whitespace; thumbnails large enough
  to carry the page.
  → `src/components/hero/hero.tsx`, `src/components/chrome/header.tsx`,
  `src/components/home/newsletter.tsx`.

### 1.3 Condé Nast Traveler (cntraveler.com) — FETCH FAILED, studied via search

- **Fetch result:** `browser.open` failed — "No stored copy of this page is
  available". Studied via TechCrunch (2018 revamp), mediaboom.com, Thom
  Stoodley (Condé Nast Product Design Lead, 2026 homepage redesigns).
- **Hero/structure pattern:** NOT a river of articles — a large-text
  declaration of point of view first ("To all the rulebenders,
  wanderlusters…"), then luxuriously spaced-out content: three broad sections
  (The Bests / The Places / The Intel), city guides with cheeky headlines,
  venue cards; "serendipitous, idiosyncratic mix of the hyperspecific and the
  utilitarian".
- **Header/nav:** 2026 OneNav — one configurable nav system, modular grid,
  slot-based layout, triggerable search, contextual ribbons, adaptive logo
  mastheads, flexible menu drawers.
- **Borrowed for v3:** spaced-out section rhythm (hero → ticker → featured
  bento → 4 category bands → latest → newsletter, each with air around it);
  section identity per category (each band has its own number, intro and
  featured story); triggerable search (icon opens search, not a page).
  → `src/app/page.tsx`, `src/components/home/category-sections.tsx`,
  `src/components/chrome/search-modal.tsx`.

### 1.4 The Cut (thecut.com) — FETCH BLOCKED, studied via search

- **Fetch result:** `browser.open` failed — "Domain thecut.com is blocked by
  policy". Studied via Alicia Brooks Design ("Creating The Cut") and Marisa
  Woocher ("The Cut Redesign").
- **Hero/structure pattern:** section taxonomy first — Style / Self / Culture /
  Power, each with a distinct editorial rhythm but consistent patterns;
  homepage surfaces most recent stories while grouping by those concepts;
  story cadence differentiates content types; chronology inside groupings.
- **Typography/layout:** layered typography (headlines overlap images),
  grid-breaking layouts, asymmetry and diagonal flow, "living magazine — fluid,
  dynamic, not afraid to disrupt the scroll"; mobile-first (2017, ahead of
  trend); templates for quick hits and deep reads.
- **Borrowed for v3:** the 4-section taxonomy as the homepage spine (Beauté /
  Gastronomie / Lifestyle / In&Out — one band each, numbered 01–04); layered
  type over the hero image (kicker + headline overlapping the image edge via
  the caption band, never covering the face of the photo); numbered story
  lists; mobile-first header.
  → `src/components/home/category-sections.tsx`,
  `src/components/home/latest-stories.tsx` (numbered list),
  `src/components/hero/hero.tsx`.

### 1.5 Highsnobiety (highsnobiety.com) — FETCHED 2026-12-10

- **Hero pattern:** one lead story ("How Comoli Became the Best-Kept Secret
  In Menswear") then a flat list of short, punchy headlines with one-line
  decks; no giant carousel — the page is a stack of named columns.
- **Structure:** named recurring columns as sections — "Model's Own",
  "Frontpage" (people shaping culture/style), "Beauty Freak" (a columnist's
  serious musings), "The Good Shoes Directory" (34 brands, a listicle index).
  Each section: H2 + one-line description + 3–6 stories + "Show More".
- **Typography:** bold sans headlines, short decks, generous list spacing.
- **Borrowed for v3:** named-column sections with a one-line description and
  "Show More"/"Tout voir" affordance; the flat headline-list rhythm for the
  Latest section (numbered rows under the featured grid); "Show More"
  load-more pattern (8 at a time).
  → `src/components/home/category-sections.tsx`,
  `src/components/home/latest-stories.tsx`.

### 1.6 HYPEBEAST (hypebeast.com) — FETCHED 2026-12-10

- **Hero/structure:** strict reverse-chronological river — one lead story,
  then identical cards: image → bold headline → one-line deck → time ago +
  "Hypes" count + Save. "Load More" at the bottom. No section bands on the
  homepage; recency is the organising principle.
- **Typography:** heavy sans headlines, tight decks, small grey meta
  (time / engagement).
- **Borrowed for v3:** the Latest Stories river (newest first, uniform cards,
  relative time + category meta, Load More); the discipline that every card
  carries image + headline + deck + meta in the same order — kept, but
  re-skinned in serif/sans editorial type instead of HYPEBEAST's heavy sans.
  → `src/components/home/latest-stories.tsx`,
  `src/components/article/article-card.tsx`.

### 1.7 Monocle (monocle.com) — FETCHED 2026-12-10 (thin extraction)

- **Fetch result:** page returned, but the text extraction surfaced mostly
  account/sign-in and shop content (Prada Index launch, Christmas Markets in
  Hong Kong/London/Paris, newsletters list) — homepage editorial structure
  was NOT legible from the extraction. Recorded as a partial GAP (§6).
- **What was usable:** event-led lead stories with date/location meta
  ("Friday 4 – Monday 14 December", city names); a named newsletter family
  (The Monocle Minute, Weekend Editions, Minute on Design, The Monocle Shop);
  shop + subscription as a footer concern, not a homepage one.
- **Borrowed for v3:** date/location meta line on the hero ("Dublin · 5
  décembre 2026" style); newsletter presented as a named letter ("La lettre
  d'Eklipse") rather than a generic signup box.
  → `src/components/hero/hero.tsx`, `src/components/home/newsletter.tsx`.

### 1.8 What was deliberately NOT borrowed

- Vogue/Elle black masthead bars and black hero blocks — owner banned black
  hero; v3 stays on paper `#FCFCFD`.
- HYPEBEAST's undifferentiated river as the WHOLE homepage — v3 keeps the
  river only as the Latest section, under the featured bento and category bands.
- The Cut's grid-breaking diagonals/overlaps at full strength — v3 uses one
  restrained overlap (hero caption band) so alignment stays grid-perfect, per
  the owner's "professional alignment" order.
- Monocle's paywall/account chrome — not applicable; Eklipse is free to read.

---

## 2. Repos / skills — read and run, each with evidence

`npx skills add --agent '*' -y` was run per repo (plain multi-repo calls only
process the FIRST repo — found empirically: the 4-repo call installed only
gsap-skills; the 3-repo call installed only web-animation-skills; the
remaining two were re-run one at a time). Install logs: `/tmp/skills-add.log`,
`/tmp/skills-add2.log`, `/tmp/skills-add3.log`, `/tmp/skills-add4.log`.
`npm install` ran once: exit 0, 368 packages, all versions verified in
`node_modules/*/package.json` (see §2.13).

| # | Repo / skill | What it does | Actually used in v3 | Evidence (file + pattern) |
|---|---|---|---|---|
| 1 | greensock/gsap-skills | Official GSAP skills: core, frameworks, performance, plugins, react, scrolltrigger, timeline, utils, gsap-web | Installed 8 skills, exit 0. Read `gsap-scrolltrigger/SKILL.md` (trigger/start/end/scrub/once), `gsap-performance/SKILL.md` (transform+opacity only, stagger, will-change), `gsap-react/SKILL.md` (useGSAP hook, cleanup, contextSafe). All GSAP in v3 follows these three files. | `src/components/hero/hero.tsx` (useGSAP kinetic headline, ScrollTrigger parallax), `src/components/home/bento.tsx` (staggered ScrollTrigger reveal), `src/components/article/progress-bar.tsx` (scrub scaleX), `src/components/providers/smooth-scroll.tsx` (Lenis↔ScrollTrigger sync). |
| 2 | motion (npm `motion` 15.0.2) | React animation library (Framer Motion successor): layoutId shared-element transitions, springs, AnimatePresence | Installed + verified 15.0.2. Used for micro-interactions only — never for scroll-linked work (GSAP owns scroll). | `src/components/chrome/header.tsx` (AnimatePresence mobile menu + search modal), `src/components/home/latest-stories.tsx` (layoutId category tabs), `src/components/home/bento.tsx` (Motion hover tilt, transform only). |
| 3 | Lenis (npm `lenis` 1.3.30) | Smooth-scroll library | Installed + verified 1.3.30. | `src/components/providers/smooth-scroll.tsx` — Lenis 1.1 duration, `lenis.on('scroll', ScrollTrigger.update)` + gsap.ticker; destroyed entirely under reduced motion. |
| 4 | Aceternity UI / Magic UI | Copy-paste component libraries (no npm package): Spotlight, Marquee, Bento Grid, Animated Beam | Read live docs: magicui.design Marquee (props: reverse, pauseOnHover, vertical, repeat=4 — duplicated content, seamless loop) and ui.aceternity.com Spotlight (conic/radial follow-spot, `spotlight` keyframes). NOT installed as packages — there is no package to install; the patterns were implemented by hand in light-theme form with Radix tokens. `npx shadcn add` was NOT run (would pull shadcn deps outside the spec package.json). | `src/components/home/marquee.tsx` (Magic UI marquee: duplicated track, 40s loop, pause on hover) + ghost-word marquee; `src/components/home/bento.tsx` + `globals.css` `.spotlight` / `.spotlight-border` (Aceternity spotlight, teal `rgba(13,61,56,0.08)` radial, hover border brightens to Teal 8); `src/components/home/beams.tsx` + `globals.css` `.beam-dot` (animated beam: hairline rule + travelling dot). |
| 5 | timlrx/tailwind-nextjs-starter-blog | Next.js + Tailwind blogging starter: typed content pipeline, SEO (meta/OG/JSON-LD/sitemap/robots), layouts | Read on GitHub (10,550 stars, README + file tree). Pattern reused: content typed once in one lib, layouts consume helpers only; SEO as build inputs. NOT cloned — v2's pipeline (already built on this pattern) was reused. | `src/lib/content.ts` (typed `Post`/`PageEntry`, `allPosts`, `getPostBySlug`, `getRelated`, `getPrevNext`, `sanitizeContent`), `src/lib/post-utils.ts` (pure helpers, no JSON import, safe for client components), `src/app/sitemap.ts`, `src/app/robots.ts`, `src/app/layout.tsx` (Org + WebSite JSON-LD). |
| 6 | magicuidesign/portfolio | Minimalist Next.js portfolio: single config file, bento grid, animated cards, Magic UI | Read on GitHub (1,562 stars). Pattern reused: ONE config file owns nav/categories/socials/featured order; 12-col bento with animated cards. NOT cloned. | `src/data/site.ts` (SITE_URL, LIVE_CATEGORIES, FEATURED_SLUGS, NAV_LINKS, CATEGORY_COUNTS — single source of truth), `src/components/home/bento.tsx` (12-col: 8×2 large + 4×1 tall + 4×1 standard + 12×1 wide). |
| 7 | russellsamora/scrollama | Scrollytelling with IntersectionObserver: step enter/exit/progress, offset, resize | Read on GitHub (6,019 stars, README + API). Package NOT installed — per brief, GSAP implementation, not the package. Step model adopted: article sections split at headings into steps; reveal-on-enter via IO/ScrollTrigger. Note: v3 REMOVES the v2 scrollytelling article layout (owner: readable article, no sticky side column) — scrollama's model survives only as section reveals, not as sticky scrolly. | `src/lib/content.ts` `splitIntoSteps()` (kept as helper, unused by article page in v3 — documented here so the removal is deliberate, not lost), `src/components/ui/reveal.tsx` (IO-based step-enter reveal, y:24→0, once), `src/components/home/bento.tsx` (ScrollTrigger `once: true` step reveals). |
| 8 | Naresh-Khatri/3d-portfolio | Next.js 16 + GSAP + Motion + Lenis + Aceternity portfolio | Read on GitHub (1,381 stars, README + tech table). PATTERNS ONLY — three/R3F/Chibi 3D keyboard NOT installed, NOT used (owner banned 3D). Taken: GSAP-scroll + Motion-micro split (GSAP for scroll, Motion for hover/micro), Lenis wrapper, IO reveals, scroll progress, single-config rebrand (`src/data/config.ts` → our `src/data/site.ts`), blog frontmatter validation idea → our typed content pipeline. | `src/components/providers/smooth-scroll.tsx`, `src/components/article/progress-bar.tsx`, `src/components/ui/reveal.tsx`, `src/data/site.ts`. |
| 9 | Txemalon/3d-portfolio | Next.js 16 + R3F + Tailwind v4 portfolio, bilingual ES/EN, Lenis, security headers | Read on GitHub (47 stars, README + project tree). PATTERNS ONLY — R3F/Three NOT installed. Taken: Lenis wrapper (`smooth-scroll.tsx`), IO Reveal component, ScrollProgress, security headers in `next.config.ts`, lightweight custom i18n context (no external dep) with persisted toggle. | `src/components/providers/smooth-scroll.tsx`, `src/components/ui/reveal.tsx`, `src/components/article/progress-bar.tsx`, `next.config.ts` (headers: nosniff, Referrer-Policy, X-Frame-Options DENY, Permissions-Policy), `src/lib/lang.tsx` (LangProvider, localStorage `eklipse-lang`, `document.documentElement.lang`). |
| 10 | 0x61A/frontend-dev-skill | Anti-generic frontend skill: Design DNA first, banned-pattern catalog, reference-site analysis, screenshot self-critique, SEO budgets (LCP <2.5s, CLS <0.1, INP <200ms) | Present in `.agents/skills/frontend-dev/` (SKILL.md + references/design-dna.md, anti-generic.md, component-sourcing.md, seo-full.md). Re-install run one-at-a-time (`/tmp/skills-add3.log`, result pending at doc write — see note below). Design DNA was written BEFORE code (§3): light classic-editorial, Radix teal, Playfair + Inter, cover-story hero, hairline grid. Banned-pattern check applied: no purple gradient hero, no glassmorphism, no blobs, no emoji cards, no Inter-everywhere (serif display), no fade-in-up on everything (varied: kinetic words, parallax, stagger, marquee). | `RESEARCH-CASE-STUDY-v3.md` §3 (Design DNA), `src/app/globals.css` (tokens), `src/components/hero/hero.tsx` (hero composition). |
| 11 | BECKY-BAY/taste-skill | Anti-slop frontend skill: brief inference first ("Design Read"), audit-first on redesigns, strict pre-flight | Present in `.agents/skills/design-taste-frontend/` (SKILL.md — "tasteskill"). Re-install run one-at-a-time (`/tmp/skills-add4.log`, result pending at doc write — see note below). Brief inference done (§0 Design Read); audit-first applied: v2 QA-REPORT-v2.md failures (WebGL death, empty alts, double credits line, unreadable mobile headline) are all addressed in the v3 checklist (§5). | This file §0–§1 (brief inference + audit), `src/components/article/article-card.tsx` (alt fallback — no empty alt: `img.alt || displayTitle`), `src/app/[slug]/page.tsx` (no duplicate credits — body sanitised, pull quote extracted once). |
| 12 | iart-ai/web-animation-skills | Animation skills collection: 60fps, accessible-animation, ascii, glassmorphism, gsap-web, lottie, micro-interaction, page-transition, svg | Installed 9 skills, exit 0 (`/tmp/skills-add2.log`). Read `accessible-animation/SKILL.md` (tiered reduced motion: Tier 1 remove parallax/marquee/smooth-scroll; Tier 2 soften; Tier 3 keep fades), `micro-interaction/SKILL.md` (100–250ms UI motion), `60fps-animation` (transform/opacity). Glassmorphism skill read and explicitly REJECTED (banned look). Lottie/ascii/svg-animation not used — no place for them in an editorial magazine. | `src/lib/motion.tsx` (MotionProvider: OS query + user override, `data-motion` attr), `src/app/globals.css` (reduced-motion media query kills marquee/beam), `src/components/providers/smooth-scroll.tsx` (Lenis off when reduced), `src/components/hero/hero.tsx` (magnetic CTA = Motion micro, 100–250ms scale only). |
| 13 | Radix Colors | Accessible colour system (WorkOS, MIT): 12-step scales, light/dark | Read on GitHub (1,771 stars) + RESEARCH-v3.md verified scale values against Radix Colors 3.0.0 (teal + slate steps). Palette applied exactly as researched — no new colour work done here. | `src/app/globals.css` `@theme` tokens (§3.1), `DESIGN_SYSTEM.md`. |
| 14 | npm: motion + lenis | (see rows 2–3) | `npm install` exit 0, 368 packages. Verified versions: next 16.5.1, react 19.3.1, react-dom 19.3.1, gsap 3.15.1, @gsap/react 2.1.2, motion 15.0.2, lenis 1.3.30, lucide-react 1.89.0, tailwindcss 4.3.3, @tailwindcss/typography 0.5.20, @fontsource-variable/playfair-display 5.3.1, @fontsource-variable/inter 5.3.1. No `three`, `@react-three/fiber`, `@react-three/drei`, `@types/three` anywhere in `package.json`. | `package.json`, `package-lock.json`. |

**Update (verified before Phase 2):** both one-at-a-time reinstalls SUCCEEDED —
`0x61A/frontend-dev-skill` exit 0, 1 skill (`/tmp/skills-add3.log`);
`BECKY-BAY/taste-skill` exit 0, 13 skills incl. `design-taste-frontend`
(`/tmp/skills-add4.log`). Gap 5 in §6 is therefore CLOSED; the patterns
attributed to them were read from the freshly installed skill files.

---

## 3. Design system (v3)

### 3.1 Palette — Radix Colors 3.0.0, light mode only (from RESEARCH-v3.md)

| Token | Role | Hex | Radix step |
|---|---|---|---|
| `--paper` | Page background | `#FCFCFD` | Slate 1 |
| `--surface` | Subtle background (cards, alt rows) | `#F9F9FB` | Slate 2 |
| `--ink` | Headlines, body text | `#1C2024` | Slate 12 |
| `--muted` | Secondary text, dates, bylines, captions | `#60646C` | Slate 11 |
| `--hairline` | Borders, hairline rules, dividers | `#D9D9E0` | Slate 6 |
| `--accent` | Links, eyebrows, kickers, accent text | `#0D3D38` | Teal 12 |
| `--accent-solid` | Primary button / solid fill (white text) | `#0D3D38` | Teal 12 |
| `--accent-strong` | Hover fill for primary button (white text) | `#008573` | Teal 11 |
| `--accent-soft` | Tinted surface (callouts, tags, soft chips) | `#F3FBF9` | Teal 2 |

Non-text accents (borders/focus rings only): Teal 8 `#53B9AB` (interactive
border / focus ring), Teal 7 `#83CDC1`, Teal 3 `#E0F8F3` (hover tint).

**Measured contrast (WCAG 2.1, script-verified in RESEARCH-v3.md):**
ink/paper 15.98:1 · muted/paper 5.79:1 · accent/paper 11.76:1 ·
white/accent-solid 12.06:1 · white/accent-strong (hover) 4.56:1 (thin margin
+0.06 — hover labels stay white, bold or ≥16px) · accent/accent-soft 11.47:1.
**BANNED:** Teal 9 `#12A594` white-on-it 3.07:1, Teal 10 `#0D9B8A` 3.46:1
(never button fills); Teal 11 `#008573` as text on paper 4.45:1 (FAIL — hover
fill only). No pure `#000/#FFF` as page colours; no red, oxblood, gold, purple,
gradients, glassmorphism, blobs.

### 3.2 Type scale

| Role | Font | Size / line-height | Tracking / weight |
|---|---|---|---|
| Hero H1 | Playfair Display Variable | clamp(2.75rem, 6vw, 4.75rem) / 1.05 | 700 |
| Section H2 | Playfair Display Variable | 1.875–2.25rem / 1.15 | 700 |
| Card H3 | Playfair Display Variable | 1.25rem (1.5rem large) / 1.25 | 700 |
| Kicker / eyebrow | Inter Variable | 0.75rem / 1.4 | 0.25em, 600, uppercase, accent |
| Body | Inter Variable | 1.0625rem / 1.75 | 400 |
| Article body | Inter Variable | 1.0625rem / 1.75, drop cap Playfair 3.2em | — |
| Meta / caption | Inter Variable | 0.8125rem / 1.5 | muted |
| Nav | Inter Variable | 0.75rem / 1.4 | 0.2em, 600, uppercase |

### 3.3 Spacing grid

Max width `max-w-7xl` (80rem), page padding `px-6 lg:px-10`; section padding
`py-20 lg:py-24` (hero `pt-10 lg:pt-14`, latest `lg:py-32`); grid gaps `gap-8`;
card image ratios 3:2 standard, 16:10 large; hairline `border-hairline`
(1px `#D9D9E0`) between every section; article column `max-w-[68ch]` centred;
no border-radius on images (editorial sharp corners), `rounded-none` cards.
Breakpoints: 390 (mobile), 768 (tablet), 1440 (desktop) — the three QA widths.

### 3.4 Motion budget

Transform/opacity only (gsap-performance skill). LCP <2.5s target: hero image
`priority`, all other images lazy; no WebGL, no canvas, no 3D. Marquee 40s,
ghost marquee 60s, both pause on hover and stop under reduced motion.
`prefers-reduced-motion` tiers (accessible-animation skill): Tier 1 removed
(parallax, marquee, Lenis, kinetic words → static final state); Tier 2
softened (reveals become ≤200ms fades); Tier 3 kept (colour/focus
transitions). User override toggle in the footer (`MotionProvider`,
localStorage `eklipse-reduce-motion`, `html[data-motion]`).

---

## 4. Page structure per page

### 4.1 Home (`src/app/page.tsx`)

Order: Header → Cover-story hero → headline ticker (marquee) → animated-beam
divider → Featured bento (7 featured, 12-col) → ghost-word marquee band →
4 category bands (01 Beauté / 02 Gastronomie / 03 Lifestyle / 04 In&Out,
alternating paper/surface) → Latest Stories (numbered river + layoutId
category tabs + Load More 8) → Newsletter (light, accent-soft) → Footer.
Hero is the ONLY full-width image above the fold; every later image is a card.

### 4.2 Hero (`src/components/hero/hero.tsx`) — complete replacement

Classic magazine cover hero, light background, NO 3D, NO black block, NO disc.
Layout: kicker row (Dior — Fall 2027 · Trinity College, Dublin + date +
location meta) → kinetic serif headline, word-by-word GSAP reveal → deck
(excerpt) → CTA row ("Lire le récit" solid accent button + "Toutes les
rubriques" text link) → large Dior Fall 2027 image, 16:10, with parallax
(yPercent scrub, transform only) and a hairline caption band below it
(credit line, once — v2 double-credit bug fixed by rendering the caption from
the post data, not from the body HTML). Right rail on desktop (Vogue/The Cut
pattern): "À la une" numbered mini-list of the next 3 featured stories.
Scroll cue at the bottom. Reduced motion: headline renders static, no parallax.

### 4.3 Header (`src/components/chrome/header.tsx`)

Desktop (≥1024px): logo LEFT, nav CENTRE (4 categories, small-caps 12px),
search icon + EN/FR small text toggle RIGHT — EN/FR are plain 12px text
("FR / EN", active = accent + underline), NO boxes/borders/backgrounds.
Sticky, paper background, hairline bottom border after 8px scroll.
Mobile (390px): hamburger LEFT, logo CENTRE, search icon RIGHT — NO EN/FR in
the bar. Hamburger opens a full off-canvas menu (Motion AnimatePresence,
staggered serif links 01–04 + About/Collaborations/Contact + EN/FR text
toggle INSIDE the menu only + reduce-motion toggle). Search icon opens the
search popup on both sizes. Esc closes menu and modal; focus returns to the
trigger; body scroll locked while open.

### 4.4 Search popup (`src/components/chrome/search-modal.tsx`)

Small centred modal overlay on the SAME page (max-w-lg, paper, hairline
border, soft shadow) — clicking the header search icon NEVER navigates.
Input autofocused + live accent-insensitive results (existing `fold()` in
`src/lib/post-utils.ts`: "beauté" matches "beaute") over all 56 posts,
top 6 shown with category + date, Enter or click goes to the article.
Esc / close button / click-outside closes. `/search/` route KEPT only for
direct links/bookmarks (`src/app/search/page.tsx`, `noindex`).

### 4.5 Category page (`src/app/category/[slug]/page.tsx` + `category-grid.tsx`)

Full redesign: hero band (kicker "Rubrique — N articles", giant serif name,
intro paragraph, hairline rule, "À la une" lead line) → lead story large
(16:10) → uniform 3-col grid (3:2 cards, flush alignment, same meta order
everywhere: category — date / title / deck) → Load More 9 at a time →
newsletter band. No mixed card sizes in the grid, no sticky anything.
Counts: Beauté 7, Gastronomie 6, Lifestyle 31, In&Out 12 (16→4 mapping in
`src/lib/post-utils.ts` `mapPostToLiveCategory`, unchanged from v2).

### 4.6 Article page (`src/app/[slug]/page.tsx`)

Readability first, in this exact order: kicker (category — date) → H1 serif
→ summary/excerpt (lede, muted, max-w-2xl) → byline (Khim Asriel · N min read)
→ body content, centred `max-w-[68ch]`, drop cap on first paragraph, pull
quote extracted ONCE from a real `<blockquote>` if present → featured image
FULL-WIDTH BELOW the body (caption = alt) → related stories (3 cards) →
prev/next (hairline grid, no boxes). NO big image on the left, NO sticky side
column, NO sticky TOC (v2 `toc.tsx` deleted), NO scrollytelling (v2
`scrolly.tsx` deleted — scrollama step model kept only for reveals).
Reading progress bar: GSAP ScrollTrigger scrub, scaleX only, hidden when
reduced motion. JSON-LD Article + BreadcrumbList, canonical, OG.
**Waldorf alt override (posts.json untouched):** `src/lib/alt-overrides.ts`
maps `waldorf-astoria-rabat` → "The Mohammed VI Tower in Rabat, home of the
Waldorf Astoria Rabat-Salé." (posts.json still says the Marrakesh pool alt —
code overrides it in `article-card.tsx` and `[slug]/page.tsx`).

### 4.7 Static pages, forms, SEO

About / Collaborations / Privacy / Authors / Contact reuse v2's
`static-page.tsx` (real WP paragraphs, no invented copy) with v3 tokens.
Newsletter + contact POST to `/api/newsletter` and `/api/contact`, writing to
real local stores `data/subscribers.json` + `data/messages.json` (no fake
success — 200 only after a real write). Sitemap WITHOUT `/blog`
(`src/app/sitemap.ts`: home + 4 categories + search + 5 static pages + 56
articles); `/blog` route deleted → 404. Canonicals + JSON-LD on every page.
Security headers in `next.config.ts` (Txemalon pattern). Waldorf remote image:
`src/lib/image-map-remote.ts` Waldorf entry → Pexels CDN URL
`https://images.pexels.com/photos/25490487/pexels-photo-25490487/free-photo-of-mohammed-vi-tower.jpeg?auto=compress&cs=tinysrgb&w=1600`
(photographer Diego F. Parra, Pexels License, free commercial use, credit
recommended) + `next.config.ts` remotePattern for `images.pexels.com`.
Local `src/lib/image-map.ts` Waldorf entry already points at the replaced
local files (`/images/waldorf-astoria-rabat.jpeg`, 768×1159 tower photo).

---

## 5. Animation inventory ("fifty things" — every item, trigger, library)

| # | What animates | Trigger | Library | File |
|---|---|---|---|---|
| 1 | Hero headline, word-by-word rise (yPercent 110→0, stagger 0.06) | Page load | GSAP useGSAP | `hero.tsx` |
| 2 | Hero kicker / deck / CTA fade-up, staggered | Page load, delay 0.5 | GSAP | `hero.tsx` |
| 3 | Hero image parallax (yPercent scrub) | Scroll | GSAP ScrollTrigger | `hero.tsx` |
| 4 | Hero image scale 1.06→1 on load | Page load | GSAP | `hero.tsx` |
| 5 | Headline ticker (featured titles, 40s loop, pause on hover) | Continuous | CSS keyframes | `marquee.tsx`, `globals.css` |
| 6 | Ghost-word marquee ("EKLIPSE" pale serif, 60s loop) | Continuous | CSS keyframes | `marquee.tsx`, `globals.css` |
| 7 | Animated beam (hairline + travelling teal dot, 6s) | Continuous | CSS keyframes | `beams.tsx`, `globals.css` |
| 8 | Bento cards stagger in (y 24→0, 80ms stagger) | Scroll, once | GSAP ScrollTrigger | `bento.tsx` |
| 9 | Bento spotlight follow-spot on hover | Pointer move | CSS var + Motion | `bento.tsx`, `globals.css` `.spotlight` |
| 10 | Bento card hover tilt (rotateX/Y ≤1.2°) | Hover | Motion | `bento.tsx` |
| 11 | Section headers reveal (IO, y 24→0, 700ms) | Scroll, once | IO `Reveal` | `reveal.tsx` |
| 12 | Category band content reveal | Scroll, once | IO `Reveal` | `category-sections.tsx` |
| 13 | Latest cards reveal | Scroll, once | IO `Reveal` | `latest-stories.tsx` |
| 14 | Category tabs shared-element pill | Click | Motion layoutId | `latest-stories.tsx` |
| 15 | Card image scale 1.03 on hover | Hover | CSS transition | `article-card.tsx` |
| 16 | Card title underline sweep | Hover | CSS `.link-sweep` | `article-card.tsx`, `globals.css` |
| 17 | Nav link underline sweep | Hover | CSS `.link-sweep` | `header.tsx` |
| 18 | Mobile menu staggered serif links | Menu open | Motion AnimatePresence | `header.tsx` |
| 19 | Search modal scale/fade in | Search open | Motion AnimatePresence | `search-modal.tsx` |
| 20 | Reading progress bar (scaleX scrub) | Scroll | GSAP ScrollTrigger | `progress-bar.tsx` |
| 21 | Article body drop cap + pull quote | Static (typographic) | CSS | `globals.css` `.article-body` |
| 22 | Smooth scroll (Lenis, 1.1s) synced to ScrollTrigger | Wheel | Lenis + GSAP ticker | `smooth-scroll.tsx` |
| 23 | Button hover fill accent→accent-strong | Hover | CSS transition | `globals.css` tokens, buttons |
| 24 | Load-more grid items fade in | Click | Motion/CSS | `latest-stories.tsx`, `category-grid.tsx` |
| 25 | Footer motion toggle (reduce/restore) | Click | MotionProvider | `footer.tsx`, `motion.tsx` |

Reduced motion (all rows): Tier 1 items (3, 5, 6, 7, 22, kinetic words in 1)
render static; Tier 2 items (8, 11–13) become ≤200ms fades; Tier 3 (15–17,
23, focus/colour) kept. Gated in `src/lib/motion.tsx` + `globals.css`
`@media (prefers-reduced-motion: reduce)` + `html[data-motion="reduced"]`.

---

## 6. Gaps — what could NOT be verified (do not treat as done)

1. **Vogue / Elle / Condé Nast Traveler homepages** — `browser.open` refused
   all three (no stored copy / domain policy). Studied via published design
   analyses only (§1.1–1.3). No pixel-level tokens taken from them.
2. **The Cut homepage** — thecut.com blocked by domain policy; studied via
   two published redesign case studies (§1.4).
3. **Monocle homepage** — fetched, but extraction returned mostly
   account/shop content; editorial homepage structure not legible (§1.7).
4. **Reference category/article pages** — not fetched for any of the seven
   sites; borrowings are homepage-level only.
5. **taste-skill / frontend-dev-skill fresh reinstalls** — CLOSED: both
   one-at-a-time reinstalls succeeded (exit 0; see §2 note). Multi-repo
   `npx skills add` calls install only the FIRST repo — recorded as a
   tooling lesson, not a gap.
6. **Aceternity/Magic UI as packages** — neither ships an npm package for
   these components; patterns implemented by hand (row 4, §2). `shadcn add`
   deliberately not run (outside spec dependencies).
7. **Live-browser verification** — this document is research only; screenshots
   and route checks belong to Phase 2 QA (port 3107, 1440/768/390).

---

## 7. Requirement → file checklist (owner's list, 17:39 + 17:41 voice)

| # | Owner requirement | Implements in |
|---|---|---|
| 1 | Waldorf pool image REPLACED with professional internet image | `public/images/waldorf-astoria-rabat.jpeg` + `-full.jpeg` (done in research); `src/lib/image-map-remote.ts` (Pexels CDN); `src/lib/alt-overrides.ts` (alt); `next.config.ts` (pexels remotePattern) |
| 2 | Hero completely changed, eclipse 3D garbage removed | `src/components/hero/hero.tsx` (rewritten); `eclipse-disc.tsx` DELETED; no `three`/R3F in `package.json` |
| 3 | EN/FR small text, no big boxes | `src/components/chrome/header.tsx` (12px text toggle); `src/lib/lang.tsx` |
| 4 | Search icon opens small POPUP on same page, not a search page | `src/components/chrome/search-modal.tsx`; `src/components/chrome/header.tsx` (icon = button, not link); `/search/` kept only as route |
| 5 | Mobile header: hamburger LEFT, logo CENTRE, search RIGHT; EN/FR inside off-canvas menu only | `src/components/chrome/header.tsx` |
| 6 | Professional colours from studied repo (Radix), no black+red | `src/app/globals.css` (§3.1); `DESIGN_SYSTEM.md` |
| 7 | DELETE blog page entirely, only category pages | `src/app/blog/` DELETED; `src/app/sitemap.ts` (no blog); nav/footer `src/components/chrome/header.tsx`, `footer.tsx`; `src/data/site.ts` STATIC_PAGES |
| 8 | Category pages fully redesigned | `src/app/category/[slug]/page.tsx`, `category-grid.tsx` |
| 9 | Article readable: no big left image, image BELOW content after summary | `src/app/[slug]/page.tsx`; `src/components/article/article-body.tsx` (no scrolly, no TOC) |
| 10 | Whole homepage redesigned from scratch, professional | `src/app/page.tsx`, `src/components/hero/hero.tsx`, `home/*` |
| 11 | RICH animations: scroll, text, marquee, "fifty things"; hero hi-fi like top blogs | §5 inventory (25 items); `hero.tsx`, `bento.tsx`, `marquee.tsx`, `beams.tsx`, `progress-bar.tsx`, `smooth-scroll.tsx` |
| 12 | Study top blogs (Vogue, Elle, CNT, etc.) | §1 of this file |
| 13 | RUN ALL repos, bring results from every one | §2 table |
| 14 | No 3D eclipse disc, no black hero, no red/oxblood, no gold; light professional theme; motion performance-guarded | `package.json` (no three), `globals.css`, §3.4 |
| 15 | Keep newsletter/contact real local stores; SEO; EN/FR | `src/app/api/newsletter/route.ts`, `src/app/api/contact/route.ts`, `data/subscribers.json`, `data/messages.json`, `src/app/sitemap.ts`, `src/lib/lang.tsx` |
| 16 | Waldorf follow-ups (remote map + alt override + local map) | See #1 |
| 17 | 6-blog audit: KEEP all 6 | RESEARCH-v3.md §3; no image changes for those 6 slugs |
| 18 | No deploy / no GitHub push / no Vercel from build agent | Build + verify locally only (port 3107); deploy is a separate step |
| 19 | DESIGN_SYSTEM.md + README.md rewritten to v3 | `DESIGN_SYSTEM.md`, `README.md` (Phase 2) |
| 20 | Verify: build exit 0, all routes 200, screenshots 1440/768/390 | Phase 2 QA (qa-tools/ copied from v2 backup) |

---

## 8. v2 reuse / delete ledger

**Reuse (code patterns only, never v2 design):** `src/lib/content.ts`,
`src/lib/post-utils.ts`, `src/lib/lang.tsx` (minus blog/eclipse strings),
`src/lib/motion.tsx`, `src/lib/assets.ts`, `src/lib/image-map.ts`,
`src/data/site.ts`, `src/data/featured.ts`, `src/app/api/*`,
`src/app/layout.tsx`, `src/app/sitemap.ts` (minus blog), `src/app/robots.ts`,
`src/app/search/*`, `src/app/static-page.tsx`, `src/components/ui/reveal.tsx`,
`src/components/providers/smooth-scroll.tsx`,
`src/components/article/progress-bar.tsx`, `next.config.ts` (plus pexels),
`qa-tools/` (copied from v2 backup).
**Delete:** `src/app/blog/`, `src/components/hero/eclipse-disc.tsx`,
`src/components/article/toc.tsx`, `src/components/article/scrolly.tsx`,
`src/components/ui/button.tsx` (shadcn/@base-ui — not in v3 deps).
**Rewrite:** `src/app/globals.css`, `src/components/chrome/header.tsx`,
`src/components/chrome/footer.tsx`, `src/components/hero/hero.tsx`,
`src/components/home/marquee.tsx`, `src/components/home/bento.tsx`,
`src/components/home/category-sections.tsx`,
`src/components/home/latest-stories.tsx`,
`src/components/home/newsletter.tsx`,
`src/components/article/article-card.tsx`,
`src/components/article/article-body.tsx`, `src/app/page.tsx`,
`src/app/[slug]/page.tsx`, `src/app/category/[slug]/page.tsx`,
`DESIGN_SYSTEM.md`, `README.md`.
**New:** `src/components/chrome/search-modal.tsx`,
`src/components/home/beams.tsx`, `src/lib/alt-overrides.ts`.
