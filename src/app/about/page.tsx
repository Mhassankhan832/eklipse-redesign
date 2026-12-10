import StaticPage from "../static-page";

export const metadata = {
  title: "À propos",
  description:
    "Eklipse Magazine est un magazine en ligne consacré au voyage, à la culture, à la mode et à la gastronomie.",
  alternates: { canonical: "https://eklipsemagazine.fr/about/" },
};

export default function AboutPage() {
  return <StaticPage slug="about" kicker="Eklipse Magazine" />;
}
