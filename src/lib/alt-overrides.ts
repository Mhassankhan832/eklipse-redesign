// Alt-text overrides — posts.json is the content source of truth and is
// NEVER edited. Its Waldorf alt still describes a Marrakesh pool ("Elegant
// pool area with sunbeds and seating in Marrakesh, Morocco"); the image was
// replaced with the Mohammed VI Tower, so the alt is overridden here, in
// code, for that slug only (RESEARCH-v3.md §2).
export const ALT_OVERRIDES: Record<string, string> = {
  "waldorf-astoria-rabat":
    "The Mohammed VI Tower in Rabat, home of the Waldorf Astoria Rabat-Salé.",
};

/** Alt text for a post's featured image, with the code-level override. */
export function altFor(slug: string, fallback: string | null | undefined): string {
  return ALT_OVERRIDES[slug] ?? fallback ?? "";
}
