# EKLIPSE MAGAZINE v2 — QA REPORT (2026-12-10)

QA agent re-verified the fresh v2 build from scratch. Live WordPress site never touched; nothing deployed. Server ran on localhost:3107 for testing only.

## Verdict: FAIL (conditional) — motion is proven, but 4 things must be fixed

The animation the owner asked for **works and is proven on video**. The build **fails** as a whole because the homepage **dies completely on any browser without WebGL** (no error boundary — the whole page unmounts to an error screen), the Dior credits line still appears twice, 14 article images have empty alt text, and the white headline is unreadable where it crosses the white sun disc on mobile.

## 1. Build

- `npm run build` (NODE_OPTIONS=--max-old-space-size=4096): **exit 0**, 77 static pages generated (route table confirms 77/77).

## 2. Routes (curl + in-browser)

| Route | Status |
|---|---|
| `/` | 200 |
| `/category/beaute/` | 200 |
| `/category/gastronomie/` | 200 |
| `/category/lifestyle/` | 200 |
| `/category/in-out/` | 200 |
| `/dior-fall-2027-trinity-college/` | 200 |
| `/golden-globes-2027-nommes/` | 200 |
| `/waldorf-astoria-rabat/` | 200 |
| `/bacha-coffee-galeries-lafayette/` | 200 |
| `/search/` | 200 |
| `/about/` | 200 |
| `/contact/` | 200 |
| `/blog/` | 200 |
| `/authors/` | 200 |
| `/collaborations/` | 200 |
| `/privacy-policy/` | 200 |
| `/sitemap.xml` | 200 |
| `/robots.txt` | 200 |
| `/this-slug-does-not-exist-xyz/` | **404 in the browser** ("This page could not be found." page renders). Note: raw curl gets 200 for the PPR static shell; browser truth is 404. |

## 3. Rendered-DOM checks (homepage, headed Firefox + Xvfb, software GL)

| Check | 1440 | 768 | 390 |
|---|---|---|---|
| Horizontal overflow (scrollWidth == innerWidth) | No (1440) | No (768) | No (390) |
| Console errors | 0 | 0 | 0 |
| Failed requests (homepage load) | 0 | 0 | 0 |
| `<img>` without alt | 0 of 29 | 0 of 29 | 0 of 29 |
| `<img>` with **empty** alt="" | **14 of 29** | 14 | 14 |
| Elements with gradient background-image | **7** | 7 | 7 |
| Gold colour (#C9A227) | 0 | 0 | 0 |
| Hero `<canvas>` present | Yes (1440x900) | Yes | Yes |
| Nav contains "In&Out" | Yes — "BEAUTÉ GASTRONOMIE LIFESTYLE IN&OUT BLOG" | Yes | Yes |

- **Empty alt (FAIL):** all 14 are article-card cover images (e.g. `26-ways-to-make-your-home-feel-like-a-modern-coastal-paradise.jpg`, `cute-jewelry-ideas-for-any-occasion.jpg`). `ArticleCard` passes `alt={img?.alt ?? displayTitle(...)}` but the content data carries empty `img.alt`, so meaningful cover images render `alt=""`.
- **Gradients (flagged, design-intended):** all 7 are `.spotlight` spans (Aceternity pattern): `radial-gradient(320px, rgba(107,15,26,0.08), transparent 70%)`, opacity-0 until hover. Not a visual defect, but they are gradient background-images.
- One hotlinked image failed in one context only: `https://eklipsemagazine.fr/wp-content/uploads/2026/12/28587831.jpeg` (`SEC_ERROR_UNKNOWN_ISSUER`) — sandbox certificate issue, not a site bug.

## 4. Content nits (Dior article, rendered text)

- Bare `.webp` filename lines: **0 — FIXED** ✓
- `"Crédits : Getty Images"` count: **2 — NOT FIXED** ✗ (required exactly once). Occurs once after the "...dazzling lights and a captivated audience." caption and once after the Sybil Connolly paragraph.

## 5. Interactions (live browser)

- **EN/FR toggle:** PASS. `<html lang>` flips fr → en → fr; H1 changes "Chez Dior, un hommage à l'Irlande au cœur du Trinity College" → "At Dior, a tribute to Ireland at the heart of Trinity College"; nav BEAUTÉ/GASTRONOMIE → BEAUTY/GOURMET. (Screenshot: `home-en-1440-top.png`.)
- **Mobile menu (390px):** PASS. Burger opens full-screen overlay (01 Beauté, 02 Gastronomie, 03 Lifestyle, 04 In&Out + À propos/Collaborations/Contact), `aria-expanded=true`, closes cleanly (0 dialogs after close).
- **Search:** PASS by typing. "Dior" → **"12 résultat(s) — « Dior »"** with genuine article cards. Nonsense query → honest empty state: "Aucun article ne correspond à cette recherche. Essayez un autre mot." Note: the `?q=` URL parameter is **ignored** — results only appear by typing in the box (bookmarked/shared search URLs don't work).
- **Newsletter:** PASS. Invalid email → "Cette adresse e-mail ne semble pas valide". Valid email → "Merci — vous êtes bien inscrit(e) à la lettre d'Eklipse". `data/subscribers.json` was reset to `[]` after the test.

## 6. Article body width (v1 bug check)

- Dior article `.article-body`: **687px @ 1440px, 342px @ 390px** — normal reading column, v1 squeeze bug gone. Progress bar visible at top of article.

## 7. Screen recording — MOTION PROVEN

- **Main clip:** [qa-recordings/homepage-scroll-1440.mp4](sandbox://workspace/eklipse-redesign/qa-recordings/homepage-scroll-1440.mp4) — **44.3s, 1440x900, h264, 8.5 MB** (also `.webm` original). ffprobe duration 44.32s > 0, non-trivial size. Recorded with Playwright video, headed Firefox under Xvfb, wheel scrolling (Lenis responds to wheel; programmatic `scrollTo` is fought by Lenis — see note below).
- **Menu clip:** [qa-recordings/mobile-menu-390.mp4](sandbox://workspace/eklipse-redesign/qa-recordings/mobile-menu-390.mp4) — 7.3s, 390x844, menu opens on camera.
- Frames extracted with ffmpeg and read back. **Confirmed visible in the frames:**
  - **~t=3s:** kinetic headline reveal mid-flight (first words visible, rest still clipped/rising) + the static CSS disc showing alone before the 3D chunk loads (lazy-load fallback works as designed).
  - **~t=5s:** 3D canvas rendered — white sun, orbital rings, stars, full headline.
  - **~t=13s → 15s → 17s:** eclipse phase change — full sun → moon crossing → **near-totality with the oxblood corona ring clearly visible** around the disc.
  - **~t=18–20s:** hero exits, marquee strip + "À la une" bento section reveal (images fading in).
  - **~t=30s:** latest stories 05–08, "CHARGER PLUS (41)", newsletter section.
  - **~t=38s:** scroll-back in progress (Waldorf feature image).
  - **Marquee moves:** two stills 1.5s apart show the text shifted left by about one item.
  - Pointer parallax: **not visibly confirmed in stills** — the effect is subtle by design (moon Y ±0.15 units) and the two probe shots look near-identical. Scroll-driven phase is the confirmed motion.
- Take 1 of the recording was discarded: it used `window.scrollTo`, which Lenis fights, so the page sat at scroll 0 for most of the clip. Take 2 (the file above) uses real wheel events.

## 8. Performance (measured, headed Firefox, software GL)

- FCP **547ms**, DOMContentLoaded **494ms**, load **953ms**.
- **LCP: no entry recorded** — this Firefox does not expose `largest-contentful-paint` entries, so no LCP number could be measured here (not a site failure).
- **3D canvas lazy-loads: YES** — at first paint only the static CSS disc is visible (video t≈3s); the `<canvas>` (1440x900) appears after, once the lazy chunk loads.

## 9. CRITICAL FINDING — homepage dies without WebGL

In **headless Firefox** (no GPU/WebGL), the homepage client-crashes: THREE throws `WebGLRenderer: Error creating WebGL context` (pageerror, 4 console errors), React unmounts the whole page, and the visitor sees only **"This page couldn't load / Reload to try again, or go back."** — no header, no content, nothing (screenshots `home-1440-top.png` from the first run). Article/category/404 pages render fine in the same browser; only the homepage dies, because the R3F `<Canvas>` throw has **no error boundary** around it. The static CSS disc fallback that was designed for exactly this case never gets shown, because the throw kills the entire React tree above it.

This was worked around for QA by running headed Firefox under Xvfb with forced software GL (`webgl.force-enabled`, `LIBGL_ALWAYS_SOFTWARE=1`) — that is how all the passing results above were obtained. WebKit was tried as a second browser and failed to launch in this environment. On a normal desktop/mobile browser WebGL is normally available, so most visitors would see the site — but any WebGL-less browser, disabled-WebGL setting, or context-creation failure turns the homepage into a dead error page. **Fix: wrap `EclipseDisc` in an error boundary (or guard on WebGL support) so the CSS disc fallback actually renders.**

## 10. Other visual defects found while reading screenshots

- **Mobile headline contrast (390px):** the white headline crosses the huge white sun disc — "hommage", "l'Irlande", "du Trinity College" are white-on-white and hard to read. Same overlap exists at 1440px in EN mode ("a tribute", "of" cross the disc edge). The disc is centred behind the text; wherever white text meets the white sun it washes out.
- **Menu overlay:** large empty black area below the links (cosmetic only).
- **Newsletter→footer gap:** a large empty white band between the newsletter block and the footer (cosmetic only).
- Otherwise clean: no overflow, overlap, clipped text, or broken images in the screenshots read (home top/mid/footer × 3 widths, category, article mid, EN, search, newsletter).

## Still broken / fix list (in priority order)

1. **Homepage total crash without WebGL** — add an error boundary / WebGL guard around the 3D hero so the CSS disc fallback renders. (Ship-blocker.)
2. **Dior "Crédits : Getty Images" appears twice** — remove one occurrence.
3. **14 article-cover images with empty alt** — populate `img.alt` in content data (or fall back to the article title in `ArticleCard`).
4. **Headline vs sun-disc contrast** — keep white headline readable where it crosses the white disc (reposition disc, add scrim, or darken text zone), worst on mobile 390px.
5. Minor: `?q=` search parameter ignored; 7 spotlight radial-gradients (design-intended, only flagging against the no-gradient rule); LCP unmeasurable in this Firefox.

## Files

- Screenshots: [qa-screenshots/](sandbox://workspace/eklipse-redesign/qa-screenshots/) (home/category/article × 1440/768/390, EN, menu, search, newsletter, disc-phase probes, marquee pair, parallax pair)
- Recordings: [qa-recordings/homepage-scroll-1440.mp4](sandbox://workspace/eklipse-redesign/qa-recordings/homepage-scroll-1440.mp4) (44.3s), [qa-recordings/mobile-menu-390.mp4](sandbox://workspace/eklipse-redesign/qa-recordings/mobile-menu-390.mp4) (7.3s)
- QA scripts + logs: [qa-tools/](sandbox://workspace/eklipse-redesign/qa-tools/) (`qa2.mjs`, `probe2.mjs`, `record2.mjs`, `phase2.mjs`, `qa-full.log`)
- QA server (port 3107) stopped after testing; `data/subscribers.json` reset to `[]`.
