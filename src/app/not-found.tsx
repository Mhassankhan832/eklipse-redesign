import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-24 text-center lg:px-10">
      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">404</p>
      <h1 className="mt-4 font-serif text-4xl font-bold text-ink lg:text-5xl">
        Page introuvable
      </h1>
      <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-muted">
        Cette page n’existe pas — ou n’existe plus. Retournez à l’accueil du
        magazine.
      </p>
      <Link
        href="/"
        className="mt-8 inline-block bg-accent px-8 py-3 text-base font-semibold text-white transition-colors hover:bg-accent-strong"
      >
        Retour à l’accueil
      </Link>
    </div>
  );
}
