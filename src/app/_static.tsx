import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StaticPage } from "@/components/article/static-page";
import { ContactForm } from "@/components/article/contact-form";
import { getPageBySlug, plainText } from "@/lib/content";
import { SITE_URL } from "@/data/site";

/** Shared renderer for the five static pages — real WP text, no invented copy. */
export function staticMetadata(slug: string): Metadata {
  const page = getPageBySlug(slug);
  if (!page) return {};
  return {
    title: plainText(page.title),
    description: plainText(page.excerpt || page.content).slice(0, 160),
    alternates: { canonical: `${SITE_URL}/${slug}/` },
  };
}

export function StaticPageView({ slug }: { slug: string }) {
  const page = getPageBySlug(slug);
  if (!page) notFound();
  const title = plainText(page.title);
  return (
    <div className="mx-auto max-w-7xl px-6 py-12 lg:px-10 lg:py-16">
      <StaticPage title={title} kicker={title} html={page.content} />
      {slug === "contact" && (
        <div className="mx-auto mt-4 max-w-3xl">
          <ContactForm />
        </div>
      )}
    </div>
  );
}
