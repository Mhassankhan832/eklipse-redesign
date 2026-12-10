import type { Metadata } from "next";
import ContactForm from "./contact-form";
import { CONTACT_EMAIL, SITE_URL } from "@/data/site";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Écrivez à Eklipse Magazine — pour toute question : info@eklipsemagazine.fr. Nous lisons chaque message.",
  alternates: { canonical: `${SITE_URL}/contact/` },
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10 lg:py-24">
      <header className="mx-auto max-w-3xl border-b border-ink pb-8 text-center">
        <p className="text-xs font-semibold tracking-[0.25em] text-oxblood uppercase">
          Bonjour !
        </p>
        <h1 className="font-display mt-3 text-4xl font-black sm:text-5xl">Contact</h1>
        <p className="mt-4 leading-relaxed text-smoke">
          N’hésitez pas à nous écrire à tout moment ! Pour toute question :{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold text-oxblood underline-offset-4 hover:underline">
            {CONTACT_EMAIL}
          </a>
          {" — "}partenariats et collaborations : {CONTACT_EMAIL}.
        </p>
      </header>
      <div className="mx-auto mt-10 max-w-[68ch]">
        <ContactForm />
        <p className="mt-6 border-t border-ink/15 pt-6 text-sm leading-relaxed text-smoke">
          Votre message est enregistré sur place — aucun e-mail n’est envoyé
          automatiquement. Nous lisons chaque message et nous efforçons de
          répondre sous quelques jours ouvrés.
        </p>
      </div>
    </div>
  );
}
