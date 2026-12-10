import type { Metadata } from "next";
import "./globals.css";
import { LangProvider } from "@/lib/lang";
import { MotionProvider } from "@/lib/motion";
import { SmoothScrollProvider } from "@/components/providers/smooth-scroll";
import { Header } from "@/components/chrome/header";
import { Footer } from "@/components/chrome/footer";
import { getSearchIndex } from "@/lib/content";
import { SITE_NAME, SITE_URL } from "@/data/site";
import { FAVICON_URL, logoAbsoluteUrl } from "@/lib/assets";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} — Beauté, Gastronomie, Lifestyle, In&Out`,
    template: `%s — ${SITE_NAME}`,
  },
  description:
    "Eklipse Magazine — un magazine en ligne consacré au voyage, à la culture, à la mode et à la gastronomie. Beauty, Gourmet, Lifestyle, In&Out.",
  icons: { icon: FAVICON_URL },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    url: SITE_URL,
    locale: "fr_FR",
  },
  twitter: { card: "summary_large_image" },
};

const ORG_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: SITE_NAME,
  url: SITE_URL,
  logo: logoAbsoluteUrl(SITE_URL),
  sameAs: [],
};

const WEBSITE_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: SITE_NAME,
  url: SITE_URL,
  inLanguage: "fr",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const searchIndex = getSearchIndex();
  return (
    <html lang="fr" suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(ORG_JSON_LD) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(WEBSITE_JSON_LD) }}
        />
      </head>
      <body>
        <LangProvider>
          <MotionProvider>
            <SmoothScrollProvider>
              <Header searchIndex={searchIndex} />
              <main>{children}</main>
              <Footer />
            </SmoothScrollProvider>
          </MotionProvider>
        </LangProvider>
      </body>
    </html>
  );
}
