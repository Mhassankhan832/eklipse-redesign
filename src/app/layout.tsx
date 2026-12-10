import type { Metadata } from "next";
import "@fontsource-variable/playfair-display";
import "@fontsource-variable/inter";
import "./globals.css";
import { LangProvider } from "@/lib/lang";
import { MotionProvider } from "@/lib/motion";
import SmoothScroll from "@/components/providers/smooth-scroll";
import Header from "@/components/chrome/header";
import Footer from "@/components/chrome/footer";
import { getSearchIndex } from "@/lib/content";
import { SITE_URL } from "@/data/site";
import { logoAbsoluteUrl } from "@/lib/assets";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Eklipse Magazine — Beauté, Gastronomie, Lifestyle, In&Out",
    template: "%s — Eklipse Magazine",
  },
  description:
    "Eklipse Magazine — le magazine qui éclipse le reste. Beauté, gastronomie, lifestyle, mode et culture, de Paris à Marrakech, de Dublin à Doha.",
  openGraph: {
    type: "website",
    locale: "fr_FR",
    alternateLocale: "en_GB",
    url: SITE_URL + "/",
    siteName: "Eklipse Magazine",
    title: "Eklipse Magazine — Beauté, Gastronomie, Lifestyle, In&Out",
    description:
      "Le magazine qui éclipse le reste. Beauté, gastronomie, lifestyle, mode et culture.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Eklipse Magazine",
    description: "Beauté, gastronomie, lifestyle, mode et culture.",
  },
  robots: { index: true, follow: true },
};

const orgJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Eklipse Magazine",
  url: SITE_URL + "/",
  email: "info@eklipsemagazine.fr",
  logo: logoAbsoluteUrl(SITE_URL),
};

const siteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Eklipse Magazine",
  url: SITE_URL + "/",
  inLanguage: ["fr", "en"],
  potentialAction: {
    "@type": "SearchAction",
    target: {
      "@type": "EntryPoint",
      urlTemplate: SITE_URL + "/search/?q={search_term_string}",
    },
    "query-input": "required name=search_term_string",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className="h-full antialiased">
      <body className="min-h-full bg-paper font-sans text-ink">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(siteJsonLd) }}
        />
        <MotionProvider>
          <LangProvider>
            <SmoothScroll>
              <Header searchIndex={getSearchIndex()} />
              <main className="flex-1">{children}</main>
              <Footer />
            </SmoothScroll>
          </LangProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
