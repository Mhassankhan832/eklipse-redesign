# Eklipse Magazine — v3 Redesign

Next.js 16 + React 19 + Tailwind v4 rebuild of eklipsemagazine.fr.
Light, professional, editorial — Radix deep teal on paper. No 3D, no black
hero, no red/oxblood/gold.

Research first, then build: `RESEARCH-CASE-STUDY-v3.md` (site study of
Vogue / Elle / Condé Nast Traveler / The Cut / Highsnobiety / HYPEBEAST /
Monocle, per-repo evidence, design system, animation inventory,
requirement→file checklist). Palette + Waldorf research: `RESEARCH-v3.md`.
Design tokens: `DESIGN_SYSTEM.md`.

## Run locally

```bash
export PATH=/home/hatch/workspace/dev-workspace/tools/code-server/lib:$PATH
npm install
npm run dev        # port 3107
```

## Build & preview (verify)

```bash
NEXT_PUBLIC_IMAGE_MODE=remote NODE_OPTIONS=--max-old-space-size=4096 npm run build
npm run start      # port 3107
```

- `NEXT_PUBLIC_IMAGE_MODE=remote` (default for previews): featured images
  served from the live site's media library (eklipsemagazine.fr) — except
  Waldorf, which hotlinks the Pexels CDN photo of the Mohammed VI Tower.
- Without it (local mode): images from `public/images/`.

## Routes

- `/` — home (cover hero, ticker, bento, 4 category bands, latest river)
- `/category/beaute/` · `/category/gastronomie/` · `/category/lifestyle/` ·
  `/category/in-out/` — category pages
- `/<slug>/` — 56 articles (image below the body)
- `/search/?q=…` — search route (direct links/bookmarks only; the header
  search icon opens a popup instead)
- `/about/` · `/authors/` · `/collaborations/` · `/contact/` ·
  `/privacy-policy/`
- `/blog/` — **deleted, 404**
- `/sitemap.xml` · `/robots.txt`

## Forms

Newsletter and contact write to real local stores — `data/subscribers.json`
and `data/messages.json` (200 only after a real write; no fake success).
No email is sent automatically.

## Deploy

This repo is build + verify locally only. Deploy is a separate step
(GitHub + Vercel, `NEXT_PUBLIC_IMAGE_MODE=remote`).
