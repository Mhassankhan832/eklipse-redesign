# EKLIPSE MAGAZINE — Design System v2

> **Status:** scaffold / direction document for the v2 rebuild.
> **Supersedes:** v1 `DESIGN_SYSTEM.md` (archived with the v1 backup — do not copy from it).
> **Context:** v1 was rejected by the owner — it looked like the old WordPress site:
> no animation, no 3D, no repo used. v2 is a **fresh rebuild**: same content,
> a new website. The live WordPress site (`eklipsemagazine.fr`) is never touched.
> Nothing here is deployed.

---

## 1. Creative direction

**Eklipse is a fashion & lifestyle eclipse: a black disc crossing a white page.**

The site is a printed luxury magazine that learned to move. Editorial first,
spectacle second: the drama comes from typography, oversized imagery, and one
choreographed 3D moment — not from decoration. Every page should feel like a
spread you could tear out and pin up.

- **Editorial, not app-like.** No dashboards, no cards-with-shadows-everywhere,
  no SaaS chrome. Think *Vogue* / *The Gentlewoman* / *KINFOLK* spreads.
- **One spectacle per page.** The hero owns the motion budget. Everything below
  it is calm, fast, and readable.
- **Black on white, with one cut of red.** The eclipse disc is the brand's
  geometry: circles, discs, crescents, radial reveals. The disc appears once
  as the hero, then echoes as small circular motifs (category dots, image
  masks, the scroll-progress ring) — never as random decoration.
- **French-first.** UI strings, dates, and kickers in French (`fr-FR`).
  English is a toggle, not the default.

**Non-goals:** no design-award gimmicks, no heavy WebGL everywhere, no
autoplay video, no parallax soup. Speed and readability still matter — the
owner's standing rule — but v2 earns its motion budget on the hero and the
article reading experience.

## 2. Brand personality

| Trait | Means in practice |
|---|---|
| **Confident** | Huge display headlines, generous whitespace, no hedging microcopy. |
| **Sensual, not loud** | Oxblood, not scarlet. Slow eases, not bounces. |
| **Parisian editorial** | French kickers, serif display, hairline rules, numbered sections. |
| **Precise** | 8-pt spacing, aligned baselines, every image credited once. |
| **Playful once** | The eclipse disc is the only toy. It reacts to scroll and pointer — nowhere else is playful. |

**Voice:** short, assured French headlines; excerpts of 1–2 sentences; no
clickbait, no ALL-CAPS shouting (except tracked-out kickers, which are the
house style).

## 3. References

### 3.1 Design references (look & feel)

- **Vogue / The Gentlewoman** — oversized serif headlines, hairline rules,
  image-led spreads, strict grids.
- **KINFOLK** — restraint: one accent, lots of air, quiet captions.
- **The Pudding (scrollytelling)** — text drives the visual; the graphic is
  sticky and changes as you read. This is the model for long-form Eklipse
  features (Dior, Waldorf, Habitas).

### 3.2 Code references studied (patterns adopted — see §11 / Appendix)

| Repo | What we take from it | Where it lands |
|---|---|---|
| `timlrx/tailwind-nextjs-starter-blog` | Contentlayer-style typed content pipeline; `layouts/` per content type; frontmatter discipline; SEO/plumbing completeness | `content/*.json` typing (`src/lib/content.ts`), article/category layouts, metadata |
| `magicuidesign/portfolio` | Single-config content file; bento grid + animated cards; shadcn/ui + Magic UI composition | Homepage bento (`components/home/bento.tsx`), `src/data/site.ts` config |
| `russellsamora/scrollama` | IntersectionObserver step model: `onStepEnter / onStepProgress`, sticky graphic + scrolling text, `data-step` offsets | Article scrollytelling (`components/article/scrolly.tsx`) — **implemented with GSAP ScrollTrigger, not the scrollama package** |
| `Naresh-Khatri/3d-portfolio` | One interactive 3D centrepiece; `src/data/config.ts` single-source rebrand; GSAP + Motion split (GSAP for scroll, Motion for micro-interactions); Lenis | Hero eclipse disc (`components/hero/eclipse-disc.tsx`), `src/data/site.ts` |
| `Txemalon/3d-portfolio` | R3F + drei + Tailwind v4 on Next.js 16; `smooth-scroll.tsx` Lenis wrapper; `Reveal.tsx` IO-based reveals; `ScrollProgress` + `SectionNav` components; security headers | `components/providers/smooth-scroll.tsx`, `components/ui/reveal.tsx`, scroll progress, `next.config.ts` headers |

### 3.3 Skills installed in this repo (`.agents/skills/`)

`gsap-core`, `gsap-scrolltrigger`, `gsap-react`, `gsap-performance`,
`frontend-dev`, `design-taste-frontend`, `60fps-animation`,
`accessible-animation`, `micro-interaction`, `page-transition-animation`.
The build agent **must** consult `gsap-scrolltrigger` + `gsap-performance`
before writing any scroll choreography, and `accessible-animation` before
shipping it. **Do not use the `glassmorphism` skill** — glassmorphism is
banned (§4, §9).

## 4. Colours

Black/white editorial base + **one** bold accent. No gold — gold is Magma's,
never Eklipse's. No purple, no gradients (except a black radial eclipse glow,
§9), no glassmorphism, no blobs.

| Token | Hex | Usage |
|---|---|---|
| `--color-paper` | `#FFFFFF` | Page background |
| `--color-ink` | `#0A0A0A` | Text, rules, hero disc |
| `--color-mist` | `#F4F4F2` | Alt section background (warm off-white, not grey-blue) |
| `--color-smoke` | `#6B6B66` | Secondary text / captions (4.6:1 on white — AA) |
| `--color-oxblood` | **`#6B0F1A`** | **THE accent** — kickers, rules, CTAs, hovers, active states |
| `--color-oxblood-deep` | `#4A0A12` | Accent pressed / dark-surface accent |
| `--color-oxblood-bright` | `#8C1D2F` | Hover brightening, large display text only |

**Why oxblood `#6B0F1A`:** a deep wine-red — the colour of Bordeaux, lipstick,
and old theatre curtains. It reads as luxury fashion, not tech-startup red;
it is warm enough to sit next to black/white editorial type, dark enough to
be AAA-safe as text (**12.3:1 on white**), and it is unmistakably *not* gold.

**Accent budget (hard rule):** oxblood covers **< 5% of any viewport** —
kicker labels, a 2-px rule, one CTA, hover underlines, the active nav dot.
Never a full section background, never body text at length, never a button
larger than a pill. If a screen has two oxblood elements, one of them is
wrong.

**Dark surfaces:** hero only. The eclipse hero is black (`#0A0A0A`); article
pages stay white. No site-wide dark mode.

## 5. Typography

**Pairing: Playfair Display (display) + Inter (body), self-hosted via
Fontsource variable fonts.** No Google Fonts CDN — fonts are bundled
(`@fontsource-variable/playfair-display`, `@fontsource-variable/inter`).

| Role | Font | Tokens / scale |
|---|---|---|
| Display / headlines | Playfair Display Variable, 700–900 | `font-display`; clamp(2.5rem → 5.5rem) hero, 2–3rem article H1 |
| Body / UI | Inter Variable, 400 / 500 / 600 | `font-sans`; 1rem/1.7 body, 0.875rem UI |
| Kickers / labels | Inter Variable, 600, tracked-out uppercase | `text-xs tracking-[0.25em] uppercase text-oxblood` |
| Captions / credits | Inter Variable, 400, 0.75rem | `text-sm text-smoke` |

**Rules**

- Display type is for headlines, numerals (`01`, `02` section numbers), and
  pull-quotes only. Never set body copy in Playfair.
- Headline leading is tight (`leading-[1.05]`); body leading is generous
  (`leading-[1.7]`).
- Article body measure: **60–68 ch** max. Never full-width text.
- French typography: non-breaking space before `! ? : ;` and inside guillemets
  (`« … »`) — enforce in content rendering, not by hand-editing JSON.
- No more than **two** weights of Playfair on any page (700 + 900).
- Fallbacks: `Georgia, serif` / `system-ui, sans-serif` — layout must not
  shift if fonts fail (Fontsource is bundled, so this is belt-and-braces).

## 6. Spacing

- **Base unit 4 px; layout rhythm on 8 px.** Section padding: `py-20`
  (mobile) → `py-32` (desktop). Component gaps: 8 / 16 / 24 / 32.
- **Page gutters:** `px-6` mobile, `px-10` tablet, `max-w-7xl mx-auto`
  desktop. Article body column is narrower than the page grid (§7).
- **Vertical rhythm:** headline → kicker gap 16 px; headline → standfirst
  24 px; paragraphs 24 px apart; image → caption 12 px.
- **Whitespace is the luxury.** When in doubt, add air, not elements.
  Minimum 96 px of breathing room above the footer on every page.

## 7. Grid

- **12-column grid, desktop** (`max-w-7xl`, 24 px gutters). Editorial
  asymmetry: hero headline spans 8 cols, offset 2; images break the grid
  (full-bleed or 10-col) while text stays in 6–8 cols.
- **Article layout:** sticky TOC in a 3-col rail (desktop only), body in
  6 cols centred, pull-quotes and galleries break out to 10 cols.
- **Homepage bento:** 12-col, 2-row feature grid — 1 large (8×2) + 2 tall
  (4×1 each) + 3 standard (4×1). Mobile: single column, strict date order.
- **Tablet (768–1024):** 8-col grid; TOC rail collapses to a top progress
  bar + jump links.
- **Mobile (<768):** single column; no multi-column text; images full-bleed
  edge-to-edge, text keeps the `px-6` gutter.

## 8. Borders / radius

- **Hairline rules are the brand's lines:** `1px solid #0A0A0A` for section
  dividers, `1px solid #E5E5E2` for list dividers. Oxblood rules are 2 px
  and only under kickers / active nav.
- **Radius: almost none.** Editorial print has corners. `rounded-none`
  default; `rounded-sm` (2 px) max for small UI (badges, inputs).
  **No pill cards, no `rounded-3xl` image blobs.** Images are rectangles —
  full-bleed or with a 1-px ink frame on white.
- **Buttons:** rectangular, 1-px ink border, uppercase tracked label;
  hover fills oxblood with white text. No shadows on buttons (§9).
- **Circular exception:** the eclipse disc and its echoes (progress ring,
  category dots) are the *only* circles on the site.

## 9. Shadows / depth

- **No drop shadows on cards, images, or UI.** Depth comes from scale,
  overlap, and the eclipse glow — not from `shadow-*`.
- **The one permitted glow:** the 3D eclipse disc may carry a black radial
  glow / corona in the hero canvas only (it is light, not a UI shadow).
- **Layering:** hero disc overlaps the headline (z-index play, `mix-blend`
  allowed on the hero only); article images overlap the text column edge by
  max 24 px on desktop.
- **No glassmorphism, no backdrop-blur panels, no frosted nav.** The header
  is solid paper with a hairline bottom border; on scroll it gains the border,
  not a blur.

## 10. Image treatment

- **Source:** `public/images/` — 63 local featured images (7 recent posts
  have `-full` variants). Article bodies still hotlink some live-site images
  (known v1 leftover — see README); new work must prefer local files.
- **Rendering:** `next/image`, explicit `width`/`height` (no layout shift),
  `sizes` per breakpoint, `priority` only on the hero image. No CSS
  `aspect-ratio` hacks without the real dimensions.
- **Crop:** editorial 3:2 for features, 4:5 for portrait cards, 16:9 for the
  hero image only. Never stretch; `object-cover` with a deliberate focal
  point (`object-position` per image where needed).
- **Colour:** no filters, no duotone, no grayscale-on-hover gimmicks.
  Hover on cards: image scales `1.03` over 600 ms ease-out, nothing else.
- **Captions & credits:** every image gets a caption line + credit where the
  source has one. **One credit line per article** (the Dior article was
  fixed to a single `Crédits : Getty Images` in the v2 scaffold).
- **Alt text:** descriptive, never the filename. Filenames (`.webp` etc.)
  must never leak into rendered output.
- **Logo:** the real leaf-lockup logo — `public/logo-black.png` on light,
  `public/logo-white.png` on the black hero. Never re-typeset the wordmark,
  never recolour the leaves, never place the logo on a busy image without a
  solid panel behind it.

## 11. Animation principles

**Choreography, not decoration.** Every animation answers: *what is the
reader supposed to notice?* If the answer is "nothing", delete it.

### 11.1 Stack & ownership

| Layer | Tool | Owns |
|---|---|---|
| Smooth scroll | **Lenis** (`lenis`) | All scrolling. The v1 ban on Lenis is **overruled** — Lenis stays. `components/providers/smooth-scroll.tsx` (Txemalon pattern). Disabled when `prefers-reduced-motion` (§14). |
| Scroll choreography | **GSAP + ScrollTrigger** (`gsap`, `@gsap/react`) | Hero disc sequence, section reveals, pinned scrollytelling, progress. `useGSAP` + `gsap.context` cleanup; never global timelines. Consult `gsap-scrolltrigger` + `gsap-performance` skills first. |
| Micro-interactions | **Motion** (`motion`) | Hovers, menu, modal, accordion, button states. Never for scroll-linked work. |
| 3D hero | **Three.js + R3F + drei** (`three`, `@react-three/fiber`, `@react-three/drei`) | The eclipse disc only. `ssr: false`, `lazy` via `next/dynamic`. |

### 11.2 The eclipse-disc hero (signature moment)

- A black disc crosses a white field as the reader scrolls the hero
  (ScrollTrigger `scrub: 1`, pinned hero, ~150 vh of scroll distance).
- Disc phases: **full white → crescent → totality (black disc, oxblood corona
  ring) → crescent out**. The headline reveals word-by-word as totality hits.
- R3F scene structure follows the 3D-portfolio pattern (Txemalon /
  Naresh-Khatri): one `<Canvas>` with a single scene component, `dpr={[1, 2]}`,
  `frameloop="demand"` when idle, `performance={{ min: 0.5 }}`, and a static
  fallback (CSS disc) if WebGL is unavailable.
- **Budget:** hero canvas ≤ 60 fps on a mid-range phone; if it drops below,
  degrade to the CSS disc automatically (`dpr` + `frameloop` guards).
- Mobile: disc animation is **scroll-driven only** (no pointer parallax),
  canvas height capped at 70 vh.

### 11.3 Patterns (from the reference repos)

- **Spotlight:** homepage feature card only — a soft oxblood radial
  follow-spot on hover, desktop pointer only, `prefers-reduced-motion`
  disables it. (Magic UI pattern, restrained to one component.)
- **Bento:** homepage grid (§7) — cards animate in with a stagger of 80 ms,
  `y: 24 → 0`, `opacity: 0 → 1`, once (`once: true`).
- **Marquee:** one ticker only — the category strip under the hero
  (Beauté · Gastronomie · Lifestyle · In&Out), slow (40 s loop), pauses on
  hover, hidden from screen readers (`aria-hidden`) with a static list
  alternative.
- **Scrollytelling:** long-form articles — sticky visual (image or pull-quote)
  left, scrolling text steps right; steps fire via ScrollTrigger with
  scrollama's step semantics (`onStepEnter`, progress 0–1). Mobile falls back
  to stacked image-then-text, no stickiness.
- **Reveals:** `Reveal.tsx` (Txemalon pattern) — IntersectionObserver-based,
  `y: 24`, 700 ms, `cubic-bezier(0.22, 1, 0.36, 1)`, once. This is the
  *only* generic reveal; no per-component custom easings.

### 11.4 Motion rules (hard)

- Easing: `cubic-bezier(0.22, 1, 0.36, 1)` (ease-out-expo) for entrances;
  `power3.out` in GSAP. **No bounce, no elastic, no spring overshoot** —
  this is a magazine, not a toy.
- Durations: micro 150–250 ms; reveals 600–800 ms; hero scrub tied to
  scroll (no fixed duration). Nothing animates longer than 1 s except the
  marquee loop.
- One animation per element per scroll pass. No competing transforms.
- **60 fps rule:** animate `transform` and `opacity` only. Never animate
  `width`, `height`, `top`, `left`, or `box-shadow`. Check with the
  `60fps-animation` skill before shipping any scroll effect.
- Lenis + ScrollTrigger must be wired together (`lenis.on('scroll',
  ScrollTrigger.update)` + `gsap.ticker`); a Lenis/ScrollTrigger mismatch is
  the #1 known failure mode — verify on a real scroll, not just on load.

## 12. Component rules

- **shadcn/ui is the base** (`components.json`, style `base-nova`, neutral
  base, CSS variables). New components are built from shadcn primitives
  (Button, Dialog, Accordion, NavigationMenu) and then restyled to this
  system — never restyle by forking shadcn source.
- **File map:** `components/hero/` (eclipse disc, hero), `components/home/`
  (bento, marquee, category strip), `components/article/` (body renderer,
  scrolly, TOC, progress bar), `components/ui/` (shadcn only),
  `components/providers/` (Lenis, theme), `src/lib/content.ts` (typed
  access to `content/*.json`), `src/data/site.ts` (single config — nav,
  categories, socials; the magicuidesign/Naresh-Khatri pattern).
- **Props over variants:** one component, explicit props — no
  `variant="fancy"` sprawl. If a component needs a third variant, it is
  probably two components.
- **Images:** always `next/image`; never raw `<img>` except inside rendered
  article HTML (which is sanitised and rewritten to local paths first).
- **Client vs server:** pages and article bodies are Server Components;
  `"use client"` only for: Lenis provider, hero canvas, scrolly, marquee,
  menu, search. A `"use client"` on a whole page is a bug.
- **No new dependencies without a reason in the PR/commit note.** The stack
  is fixed: Next 16.5, React 19, Tailwind v4, GSAP, Motion, Lenis, R3F/drei,
  shadcn, lucide. Aceternity/Magic UI patterns are copied as *patterns*,
  not installed as packages, unless the build agent justifies it.
- **Naming:** French UI strings in the code (`À la une`, `Lire la suite`),
  English identifiers (`FeaturedGrid`, `ArticleBody`).

## 13. Breakpoints

Tailwind defaults, used as **editorial** breakpoints (not device targets):

| Token | Width | What changes |
|---|---|---|
| base | < 640 px | Single column; hero disc 70 vh; TOC hidden; bento stacks; nav = full-screen menu |
| `sm` | 640 px | 2-col card rows; larger kickers |
| `md` | 768 px | 8-col grid; TOC becomes top jump-links; hero headline scales up |
| `lg` | 1024 px | 12-col grid; sticky TOC rail appears; bento 12-col layout; desktop nav |
| `xl` | 1280 px | Max content width locks at `max-w-7xl`; hero type hits max size |
| `2xl` | 1536 px | No layout change — only the page background extends (content stays capped) |

- **Never design for a breakpoint the owner will not test.** The owner checks
  mobile first; every feature must be verified at 390 px before desktop.
- Touch targets ≥ 44 px. Hover-only affordances must have a tap equivalent.

## 14. Accessibility (WCAG 2.2 AA)

- **Contrast:** body text ≥ 4.5:1, large display text ≥ 3:1, UI components
  and focus indicators ≥ 3:1. Oxblood `#6B0F1A` on white is 12.3:1 (AAA);
  smoke `#6B6B66` on white is 4.6:1 (AA) — do not lighten smoke further.
- **Focus:** visible 2-px oxblood outline on every interactive element
  (`:focus-visible`, already in `globals.css`). Never `outline: none`
  without a replacement.
- **Keyboard:** full tab order through nav → hero CTA → articles → footer;
  the 3D canvas is `aria-hidden` with a text equivalent beside it; the menu
  traps focus while open and returns focus on close; `Esc` closes menu,
  modal, and search.
- **Semantics:** one `<h1>` per page; article body uses real heading levels
  from the source HTML (normalised to a single hierarchy); images have alt
  text or `alt=""` when decorative; the marquee is `aria-hidden` with a
  static alternative.
- **Reduced motion — three tiers (mandatory):**
  1. `prefers-reduced-motion: reduce` → **all** scroll choreography,
     marquee, parallax, and the 3D disc become static: hero shows the
     totality frame, reveals render in final state, Lenis is not initialised.
  2. `prefers-reduced-motion: no-preference` → full experience.
  3. Runtime toggle in the footer ("Réduire les animations") that sets tier 1
     behaviour for the session, for users who cannot set the OS preference.
  Implement with a single `useReducedMotion()` hook + a `MotionProvider`;
  never check the media query ad hoc in components. Consult the
  `accessible-animation` skill.
- **Performance as accessibility:** LCP < 2.5 s on 4G, CLS < 0.1, no layout
  shift from fonts (Fontsource bundled) or images (explicit dimensions).

## 15. Implementation map (for the build agent)

1. **Start from this scaffold, not from v1.** v1 (`eklipse-redesign-v1/`) is
   reference only — its content files were copied, nothing else.
2. **Order of work:** (a) `src/lib/content.ts` + `src/data/site.ts` types;
   (b) providers (Lenis, MotionProvider); (c) hero eclipse disc with
   reduced-motion fallback; (d) homepage bento + marquee; (e) category pages
   (4 sections: Beauté, Gastronomie, Lifestyle, In&Out — provisional 16→4
   mapping from v1, unconfirmed by owner); (f) article pages (progress bar,
   sticky TOC, related, prev/next); (g) search, About/Collaborations/Contact/
   Privacy; (h) EN/FR toggle (default FR).
3. **Content model:** `content/posts.json` (56 posts), `content/categories.json`,
   `content/pages.json` (13 pages). Slugs are stable — preserve them for SEO.
   Article bodies are WP HTML: sanitise, rewrite image URLs to local
   `public/images/` where a match exists, keep the rest as-is.
4. **Known content debts (do not silently reintroduce):** ~200 in-body images
   still hotlink the live site; 6 older articles reference remote `.webp`
   files; the Dior gallery figures were deleted in the scaffold (no local
   files existed) — do not restore them from the live site without asking.
5. **Verification before claiming done:** `npm run build` exit 0; routes
   return 200; screenshots at 1440 / 768 / 390; no horizontal overflow;
   0 console errors; hero disc visibly animates on scroll (screen recording,
   not just screenshots); reduced-motion tier 1 verified with the OS setting
   on. See `verify_before_reporting_done` discipline.
6. **Never:** touch the live WordPress site; deploy anything; add gold,
   purple gradients, glassmorphism, blobs, or a second accent; copy v1
   components/CSS; claim a step is done without the live check above.

---

## Appendix — Reference-repo pattern adoption (summary)

| Pattern | Source | Adopted as |
|---|---|---|
| Typed content pipeline + per-type layouts | timlrx starter blog | `src/lib/content.ts`, `layouts/` discipline, SEO plumbing |
| Single-config content + bento + animated cards | magicuidesign portfolio | `src/data/site.ts`, homepage bento |
| Scrollytelling step model (IO, sticky graphic) | scrollama | Article scrolly via GSAP ScrollTrigger (same semantics, no scrollama dep) |
| One interactive 3D centrepiece; GSAP-scroll + Motion-micro split; Lenis | Naresh-Khatri 3d-portfolio | Eclipse-disc hero, animation ownership split (§11.1) |
| R3F + drei + Tailwind v4 on Next 16; Lenis wrapper; IO reveals; scroll progress; security headers | Txemalon 3d-portfolio | Hero scene structure, `smooth-scroll.tsx`, `Reveal.tsx`, progress/nav, `next.config.ts` headers |

*Design System v2 — written for the Eklipse Magazine rebuild, 2026-12-10.
Accent `#6B0F1A`. Type: Playfair Display + Inter (Fontsource). No gold.*
