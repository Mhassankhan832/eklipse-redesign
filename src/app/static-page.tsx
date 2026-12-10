import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPageBySlug, pageParagraphs } from "@/lib/content";
import { SITE_URL } from "@/data/site";

// Shared renderer for the real WordPress page texts (About,
// Collaborations, Privacy Policy): Elementor markup is stripped and the
// genuine paragraphs are rendered as editorial text. No invented copy.
export function pageMeta(slug: string, title: string, description: string): Metadata {
  void slug;
  return {
    title,
    description,
    alternates: { canonical: `${SITE_URL}/${slug}/` },
  };
}

export default function StaticPage({ slug, kicker }: { slug: string; kicker: string }) {
  const page = getPageBySlug(slug);
  if (!page) notFound();
  const paragraphs = pageParagraphs(page.content);
  const title = page.title.replace(/<[^>]+>/g, "");

  return (
    <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10 lg:py-24">
      <header className="mx-auto max-w-3xl border-b border-ink pb-8 text-center">
        <p className="text-xs font-semibold tracking-[0.25em] text-oxblood uppercase">{kicker}</p>
        <h1 className="font-display mt-3 text-4xl font-black sm:text-5xl">{title}</h1>
      </header>
      <div className="mx-auto mt-10 max-w-[68ch] space-y-6 text-base leading-[1.7]">
        {paragraphs.map((p, i) =>
          p.startsWith("HEAD") ? (
            <h2 key={i} className="font-display pt-4 text-2xl font-bold">
              {p.slice(4).trim()}
            </h2>
          ) : p.startsWith("ITEM") ? (
            <p key={i} className="pl-4">
              <span className="text-oxblood">— </span>
              {p.slice(4).trim()}
            </p>
          ) : (
            <p key={i}>{p}</p>
          ),
        )}
      </div>
    </div>
  );
}
