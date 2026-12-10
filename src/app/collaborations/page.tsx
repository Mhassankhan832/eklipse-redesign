import StaticPage from "../static-page";

export const metadata = {
  title: "Collaborations",
  description:
    "Eklipse Magazine collabore avec des marques, des hôtels, des destinations et des créatifs. Écrivez à info@eklipsemagazine.fr.",
  alternates: { canonical: "https://eklipsemagazine.fr/collaborations/" },
};

export default function CollaborationsPage() {
  return <StaticPage slug="collaborations" kicker="Travaillons ensemble" />;
}
