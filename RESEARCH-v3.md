# EKLIPSE Magazine v3 — Research

Research only. No site code was built or changed. Image files were replaced in
`public/images/` as listed below.

Sources studied:

- Radix Colors — https://github.com/radix-ui/colors (README + scales, MIT,
  WorkOS). Scale values verified against Radix Colors 3.0.0
  (teal + slate steps).
- Design skills read before deciding:
  `eklipse-redesign-v2/.agents/skills/design-taste-frontend/SKILL.md`
  (one accent, saturation < 80%, colour-consistency lock, no pure black/white,
  single page theme) and
  `eklipse-redesign-v2/.agents/skills/frontend-dev/SKILL.md`
  (Design DNA first, accessibility floor = WCAG AA, responsive to 375px).

Design read (per the design-taste skill): *editorial / magazine redesign for
luxury-lifestyle readers, light classic-editorial language, leaning toward
Radix Colors + restrained motion.*

## 1. Colour system — deep teal on cool paper

**Accent family picked: deep teal (Radix Teal).** Navy (Radix Blue) was the
runner-up, but blue/indigo is Radix's default accent and reads generic;
teal is distinctive for an editorial luxury magazine and pairs with the cool
slate neutrals. No red, no gold, no purple, no gradients, no glassmorphism.

**Important measurement findings (script-verified, WCAG 2.1 formula):**

- Radix Teal 9 `#12A594` (the "solid" step) with white text is only **3.07:1**
  and Teal 10 `#0D9B8A` only **3.46:1** — both FAIL 4.5:1. They must NOT be
  used for any text-bearing button or badge.
- Radix Teal 11 `#008573` (the "low-contrast text" step) is **4.45:1 on the
  paper background** — it FAILS on paper (passes only on pure white,
  4.56:1, margin +0.06). So accent text uses Teal 12, and Teal 11 is used
  only as the button-hover fill, where white text on it measures 4.56:1.

### Tokens (all Radix Colors 3.0.0, light mode)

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

Non-text accents (borders/focus rings only, no 4.5:1 requirement):
Teal 8 `#53B9AB` (interactive border / focus ring), Teal 7 `#83CDC1`,
Teal 3 `#E0F8F3` (hover tint for soft surfaces).

### Measured contrast ratios (WCAG 2.1 relative-luminance formula, script-run)

| Foreground | Background | Ratio | Verdict |
|---|---|---|---|
| Ink `#1C2024` | Paper `#FCFCFD` | **15.98:1** | Pass |
| Ink `#1C2024` | White `#FFFFFF` | 16.39:1 | Pass |
| Muted `#60646C` | Paper `#FCFCFD` | **5.79:1** | Pass |
| Muted `#60646C` | Surface `#F9F9FB` | 5.65:1 | Pass |
| Accent `#0D3D38` (Teal 12) | Paper `#FCFCFD` | **11.76:1** | Pass |
| Accent `#0D3D38` (Teal 12) | Accent-soft `#F3FBF9` | 11.47:1 | Pass |
| Ink `#1C2024` | Accent-soft `#F3FBF9` | 15.59:1 | Pass |
| White `#FFFFFF` | Accent-solid `#0D3D38` (Teal 12) | **12.06:1** | Pass |
| White `#FFFFFF` | Accent-strong `#008573` (Teal 11, hover) | **4.56:1** | Pass — thin margin (+0.06); keep hover label white, bold or ≥16px |
| Accent `#008573` (Teal 11) | Paper `#FCFCFD` | 4.45:1 | **FAIL — do not use Teal 11 as text on paper** |
| White `#FFFFFF` | Teal 9 `#12A594` | 3.07:1 | **FAIL — do not use Teal 9/10 as button fill** |
| White `#FFFFFF` | Teal 10 `#0D9B8A` | 3.46:1 | **FAIL — do not use Teal 9/10 as button fill** |

Every text colour in the token table is ≥ 4.5:1 on its background. The only
two sub-4.5 pairs are the ones explicitly banned above.

Notes for the build team:

- Neutrals are cool Slate (blue undertone), deliberately NOT warm beige —
  the design-taste skill bans the beige + brass/oxblood default for premium
  briefs, and the owner already rejected warm/red directions.
- One theme only: light. No dark-mode section flips (theme lock, per skill).
- No pure `#000000` / `#FFFFFF` as page colours; paper is Slate 1.
- The 17:41 voice addition (rich scroll/text/marquee animation, Vogue/Elle
  level hero) does not change this palette; motion must stay
  performance-guarded and honour `prefers-reduced-motion`.

## 2. Waldorf Astoria Rabat — image REPLACED

Old image: file `20453463.jpeg` — a generic riad-pool courtyard with sunbeds.
Its own alt text in `content/posts.json` says: *"Elegant pool area with
sunbeds and seating in Marrakesh, Morocco"* — wrong city (Marrakesh, not
Rabat) and a pool. The article itself is about the Tour Mohamed VI
(*"une fusée de verre de 250 mètres de hauteur, la Tour Mohamed VI… qui
accueille le Waldorf Astoria Rabat"*).

Replacement:

- **Photo page:** https://www.pexels.com/photo/mohammed-vi-tower-25490487/
- **Direct CDN URL (hotlink for the deployed site):**
  `https://images.pexels.com/photos/25490487/pexels-photo-25490487/free-photo-of-mohammed-vi-tower.jpeg?auto=compress&cs=tinysrgb&w=1600`
- **Photographer:** Diego F. Parra
- **Licence:** Pexels License (free for commercial use, no attribution
  required; credit "Photo by Diego F. Parra on Pexels" recommended)
- **Subject:** the Mohammed VI Tower in Rabat — the sail-shaped 250 m glass
  tower, photographed 31 May 2024, 4912×7360, Nikon D800.
- **Files installed** (same filenames, same portrait 2:3 slot):
  - `public/images/waldorf-astoria-rabat.jpeg` — 768×1159, 113 KB
  - `public/images/waldorf-astoria-rabat-full.jpeg` — 1600×2397, 412 KB
  (the `-full` file was the same pool image at 795×1200, so it was replaced
  too — otherwise the article page would still show the pool)
- **Why it fits:** the Waldorf Astoria Rabat-Salé occupies floors 29–46 of
  this exact tower (55 rooms/suites, Alain Ducasse restaurant, opened 2026);
  the photo shows the hotel's own building, not a generic pool. Portrait
  format matches the existing slot exactly (768×1159).
- **Minor caveat:** shot in May 2024, the foreground still shows the
  then-unfinished surroundings (bare earth / light construction on the left).
  The tower itself dominates the frame and reads clean and professional.

**Follow-ups for the build team (not done here — research + files only):**

1. `src/lib/image-map-remote.ts` still points the Waldorf entry at the live
   pool files (`20453463-768x1159.jpeg` / `20453463.jpeg`). In remote mode
   the deployed site hotlinks those — update the entry to the Pexels CDN URL
   above (or to the local files in local mode).
2. `content/posts.json` → `waldorf-astoria-rabat` → `featuredImage.alt`
   still says "Elegant pool area with sunbeds… in Marrakesh". Suggested new
   alt: *"The Mohammed VI Tower in Rabat, home of the Waldorf Astoria
   Rabat-Salé."*

## 3. Audit — the other 6 real blogs

Each image was viewed and compared with its post (title + excerpt in
`content/posts.json`). Verdict: **KEEP all 6. No replacements.**

| Post (slug) | Image actually shows | Post subject | Verdict |
|---|---|---|---|
| `dior-fall-2027-trinity-college` | Fashion runway, audience, stage lights | Dior Fall 2027 show at Trinity College Dublin | **KEEP** — on-topic runway shot. Minor caveat: a "COPENHAGEN FASHION WEEK" sign is visible on the back wall; it is a generic runway image, not the Dior show itself, but the subject (fashion show) is right. |
| `bacha-coffee-galeries-lafayette` | Cappuccino with heart latte art in an ornate cup | Bacha Coffee opens at Galeries Lafayette Haussmann | **KEEP** — on-topic coffee image. |
| `golden-globes-2027-nommes` | Gold statuette + film clapperboard on black | Golden Globes 2027 nominees | **KEEP** — on-topic film-awards imagery. Caveat: the statuette is Oscar-style, not a Golden Globe; generic awards photo, subject is correct. |
| `our-habitas-ras-abrouq-qatar` | Rippled desert dunes meeting the sea | Our Habitas Ras Abrouq, desert/coastal Qatar | **KEEP** — on-topic; Ras Abrouq is a desert site on the Gulf coast. |
| `sybil-connolly-dior-de-dublin` | B&W 1950s-style portrait: woman in straw boater hat, long gloves | Sybil Connolly, "Dior of Dublin", 1950s Irish couture | **KEEP** — on-topic vintage-fashion portrait, fits the era and subject. |
| `dune-3-dernier-volet` | Golden desert dunes at sunset | "Dune 3", final film of the saga (desert planet) | **KEEP** — on-topic; dunes are the saga's iconic visual. Different photo from the Habitas dunes image (smooth golden dunes vs rippled dunes + sea). |

Rule applied: replace only a clearly wrong/mismatched image. All six are
on-topic; generic-but-correct images were left alone. The only change in
this task is the Waldorf image (Section 2).
