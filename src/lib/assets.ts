// Brand assets — local files by default; the live site's own media library
// when NEXT_PUBLIC_IMAGE_MODE=remote (Vercel preview: the repo carries no
// binary assets, so the same logo files are served from eklipsemagazine.fr).
export const IMAGE_MODE_REMOTE =
  process.env.NEXT_PUBLIC_IMAGE_MODE === "remote";

const LIVE_MEDIA = "https://eklipsemagazine.fr/wp-content/uploads/2026/12";

export const LOGO_BLACK = IMAGE_MODE_REMOTE
  ? `${LIVE_MEDIA}/eklipse-leaf-lockup-kaviar-system-black-transparent.png`
  : "/logo-black.png";

export const LOGO_WHITE = IMAGE_MODE_REMOTE
  ? `${LIVE_MEDIA}/eklipse-leaf-lockup-kaviar-system-white-transparent.png`
  : "/logo-white.png";

export const FAVICON_URL = IMAGE_MODE_REMOTE
  ? `${LIVE_MEDIA}/favicon-final-exact-512.png`
  : "/favicon.png";

/** Absolute logo URL for JSON-LD (SITE_URL-prefixed in local mode). */
export function logoAbsoluteUrl(siteUrl: string): string {
  return LOGO_BLACK.startsWith("http") ? LOGO_BLACK : `${siteUrl}${LOGO_BLACK}`;
}
