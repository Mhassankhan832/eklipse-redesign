import type { Metadata } from "next";
import { Suspense } from "react";
import SearchClient from "./search-client";
import { allPosts } from "@/lib/content";
import { SITE_URL } from "@/data/site";

export const metadata: Metadata = {
  title: "Recherche",
  description: "Rechercher dans les 56 articles d’Eklipse Magazine.",
  alternates: { canonical: `${SITE_URL}/search/` },
  robots: { index: false, follow: true },
};

// Reads ?q= on the server so a shared/bookmarked search URL runs the
// search on load. Awaiting searchParams blocks prerendering, so it lives
// in this inner component behind <Suspense> and streams in.
async function SearchWithQuery({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const sp = await searchParams;
  const initialQ = typeof sp.q === "string" ? sp.q : "";
  return <SearchClient posts={allPosts} initialQ={initialQ} />;
}

export default function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  return (
    <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10 lg:py-24">
      <header className="text-center">
        <p className="text-xs font-semibold tracking-[0.25em] text-oxblood uppercase">
          Eklipse Magazine
        </p>
        <h1 className="font-display mt-3 text-4xl font-black sm:text-5xl">Recherche</h1>
      </header>
      <Suspense>
        <SearchWithQuery searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
