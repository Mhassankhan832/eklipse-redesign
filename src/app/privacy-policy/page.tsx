import StaticPage from "../static-page";

export const metadata = {
  title: "Politique de confidentialité",
  description:
    "Politique de confidentialité, conditions d’utilisation et politique de remboursement d’Eklipse Magazine. Mise à jour : 7 décembre 2026.",
  alternates: { canonical: "https://eklipsemagazine.fr/privacy-policy/" },
};

export default function PrivacyPage() {
  return <StaticPage slug="privacy-policy" kicker="Eklipse Magazine" />;
}
