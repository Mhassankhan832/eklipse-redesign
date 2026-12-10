import { pageParagraphs } from "@/lib/content";

/**
 * Static page (About / Collaborations / Privacy / Authors) — real WP text
 * from content/pages.json, no invented copy. Headings and list items from
 * the Elementor blob are rendered as headings / list items.
 */
export function StaticPage({ title, kicker, html }: { title: string; kicker: string; html: string }) {
  const parts = pageParagraphs(html);
  return (
    <div className="mx-auto max-w-3xl">
      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">{kicker}</p>
      <h1 className="mt-4 font-serif text-4xl leading-tight font-bold text-ink lg:text-5xl">
        {title}
      </h1>
      <div className="mt-8 border-t border-hairline pt-8">
        {parts.map((part, i) => {
          if (part.startsWith("HEAD")) {
            return (
              <h2 key={i} className="mt-10 mb-4 font-serif text-2xl font-bold text-ink first:mt-0">
                {part.replace(/^HEAD\s*/, "")}
              </h2>
            );
          }
          if (part.startsWith("ITEM")) {
            return (
              <p key={i} className="mb-2 pl-5 text-[1.0625rem] leading-relaxed text-ink">
                <span className="mr-2 text-accent" aria-hidden="true">—</span>
                {part.replace(/^ITEM\s*/, "")}
              </p>
            );
          }
          return (
            <p key={i} className="mb-6 text-[1.0625rem] leading-relaxed text-ink">
              {part}
            </p>
          );
        })}
      </div>
    </div>
  );
}
