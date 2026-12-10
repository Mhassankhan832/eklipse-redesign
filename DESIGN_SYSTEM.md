# EKLIPSE Magazine — Design System v4

Light, professional, high-end magazine. One theme only: light. No dark-mode
section flips. No gold, no purple, no gradients, no glassmorphism, no blobs,
no black hero, no 3D, no oxblood/red-on-black.

## 1. Tokens (Radix Colors 3.0.0, light mode)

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

**BANNED:** Teal 9 `#12A594` (white-on-it 3.07:1) and Teal 10 `#0D9B8A`
(3.46:1) as fills; Teal 11 `#008573` as text on paper (4.45:1 — hover fill
only). No pure `#000/#FFF` as page colours.

In Tailwind v4 these tokens live in `src/app/globals.css` `@theme inline`
as `--color-paper`, `--color-surface`, `--color-ink`, `--color-muted`,
`--color-hairline`, `--color-accent`, `--color-accent-solid`,
`--color-accent-strong`, `--color-accent-soft`, `--color-teal-8/7/3`, so
`bg-paper`, `text-ink`, `border-hairline`, `text-accent` etc. work as
utilities. The same block maps the shadcn / Magic UI theme vars onto the
palette (`--color-background: #FCFCFD`, `--color-primary: #0D3D38`,
`--color-foreground: #1C2024`, `--color-border: #D9D9E0`, `--color-ring:
#53B9AB`) — MagicCard, Ripple and the buttons depend on them.

## 2. Type scale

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

Fonts are self-hosted via Fontsource
(`@fontsource-variable/playfair-display`, `@fontsource-variable/inter`),
imported in `globals.css`. **No Google Fonts anywhere** — the sandbox and
the deploy target both block `fonts.gstatic.com`.

## 3. Spacing grid

Max width `max-w-7xl` (80rem), page padding `px-6 lg:px-10`; section padding
`py-20 lg:py-24` (hero `pt-10 lg:pt-14`); grid gaps `gap-8`; card image
ratios 3:2 standard, 16:10 large; hairline `border-hairline` (1px `#D9D9E0`)
between every section; article column `max-w-[68ch]` centred; no
border-radius on images (editorial sharp corners), `rounded-none` cards.
Breakpoints: 390 (mobile), 768 (tablet), 1440 (desktop) — the three QA widths.

## 4. Magic UI components (installed via `npx shadcn@latest add @magicui/*`)

Source lives in `src/components/ui/` (shadcn CLI install, verified live —
see README.md). Every component is recolored to the palette above; the
defaults that were overridden are noted.

| Component | Where it renders | Brand adaptation |
|---|---|---|
| Marquee | `src/components/home/ticker.tsx` (headline ticker) | ink on paper, 40s, pause on hover |
| BentoGrid / BentoCard | `src/components/home/bento.tsx` (featured stories) | text colours re-tokened to ink/muted, icon to accent, `rounded-none`; photo top 42%, text on paper |
| BlurFade | `src/components/ui/reveal.tsx` (all scroll reveals) | wrapped as `Reveal`; duration/delay via props |
| TextAnimate | `src/components/hero/hero.tsx` (hero headline) | `by="word"`, `animation="blurInUp"` |
| ScrollProgress | `src/components/article/progress-bar.tsx` (article reading bar) | hardcoded purple gradient replaced at source with solid `#0D3D38`, 3px |
| NumberTicker | `src/components/home/stats.tsx` (stats row) | `text-black` default overridden to ink via className |
| InteractiveHoverButton | `src/components/hero/hero.tsx` (Read story), `src/components/home/latest-stories.tsx` + `src/components/article/category-grid.tsx` (Load More) | `bg-primary` = teal via theme vars |
| DotPattern | `src/components/home/newsletter.tsx` (newsletter band only) | faint teal, `glow={false}`, opacity 0.08 |
| BorderBeam | `src/components/home/bento.tsx` (lead card only) | `colorFrom #0D3D38` → `colorTo #2A7F74`; wrapper `overflow-hidden` so the beam never spills past the viewport |
| MagicCard | `src/components/home/bento.tsx` (explore card only) | gradient mode, teal-tinted `gradientFrom #E0F8F3` / `gradientTo #83CDC1`, `gradientColor rgba(13,61,56,0.12)` |
| PulsatingButton | `src/components/home/newsletter.tsx` (Subscribe CTA only) | `pulseColor #0D3D38`, `bg-accent` |
| AnimatedList | `src/components/home/latest-stories.tsx` (latest headlines stack) | builds up once, newest on top; not a ticker |
| Ripple | `src/components/hero/hero.tsx` (kicker badge) | faint, `mainCircleSize 20`, 3 circles, masked |

NOT used (off-brand): NeonGradientCard, AnimatedGradientText, ShimmerButton.

## 5. Motion budget

Transform/opacity only. LCP <2.5s target: hero image `priority`, all other
images lazy; no WebGL, no canvas, no 3D. Marquee 40s, pause on hover.
GSAP owns scroll work (hero parallax, ScrollTrigger); `motion` owns
micro-interactions (menu, modal, hover); Lenis smooth scroll synced with
ScrollTrigger.

`prefers-reduced-motion` tiers (accessible-animation skill):
- **Tier 1 (removed):** parallax, marquee, Lenis, kinetic words → static
  final state; ScrollProgress hidden; Ripple static.
- **Tier 2 (softened):** reveals become ≤200ms fades (`Reveal`).
- **Tier 3 (kept):** colour/focus transitions, hover states.

User override toggle in the footer and the mobile menu
(`MotionProvider`, localStorage `eklipse-reduce-motion`,
`html[data-motion]`). Gated in `src/lib/motion.tsx` + `globals.css`
`@media (prefers-reduced-motion: reduce)`.

## 6. Content model

- `content/posts.json` (56 posts), `content/pages.json` (13 pages),
  `content/categories.json` (16) — source of truth, never edited.
- `src/lib/content.ts` — typed pipeline (`Post`, `PageEntry`, `allPosts`,
  `getPostBySlug`, `getRelated`, `getPrevNext`, `sanitizeContent`,
  `extractPullQuote`, `pageParagraphs`).
- `src/lib/post-utils.ts` — pure helpers safe for client components
  (`imageFor`, `mapPostToLiveCategory`, `fold`, `formatDate`, …).
- 16 → 4 live-category mapping in `mapPostToLiveCategory`
  (Beauté 7, Gastronomie 6, Lifestyle 31, In&Out 12).
- EN/FR: `src/lib/lang.tsx` (`LangProvider`, localStorage `eklipse-lang`,
  default FR, `document.documentElement.lang`). UI strings only — article
  bodies stay French as published.

## 7. Images

- Local mode (default): `public/images/` + `public/logo-*.png`, via
  `src/lib/image-map.ts` (generated from posts.json + public/images).
- Remote mode (`NEXT_PUBLIC_IMAGE_MODE=remote`): the live site's media
  library via `src/lib/image-map-remote.ts`; logos via `src/lib/assets.ts`.
- **Waldorf:** the live pool file (`20453463`) is NEVER used. Both maps
  point the Waldorf entry at the Pexels Mohammed VI Tower photo
  (`images.pexels.com/photos/25490487/…`, Diego F. Parra, Pexels licence);
  alt overridden in code to "The Mohammed VI Tower in Rabat, home of the
  Waldorf Astoria Rabat-Salé." (`src/lib/alt-overrides.ts`). `posts.json`
  is untouched. `summarize()` also blanks featured-image URLs from
  client-bound summaries so the pool URL can never leak into HTML.
- `next.config.ts` remotePatterns: `eklipsemagazine.fr/wp-content/uploads/**`
  and `images.pexels.com/photos/**`.

## 8. SEO & structure

- Canonicals + OG + JSON-LD (Organization + WebSite in layout; Article +
  BreadcrumbList per article). Sitemap: home + 4 categories + search + 5
  static pages + 56 articles — **no /blog/** (route deleted entirely).
- Security headers in `next.config.ts` (nosniff, Referrer-Policy,
  X-Frame-Options DENY, Permissions-Policy).
- Newsletter + contact POST to `/api/newsletter` + `/api/contact`, writing
  real `data/subscribers.json` + `data/messages.json` (200 only after a
  real write, no fake success).
