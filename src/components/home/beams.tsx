// Animated beam divider — Aceternity "animated beam" pattern, light form:
// a hairline rule with a small teal dot travelling along it (transform only).
// Pure CSS animation; stops under prefers-reduced-motion (globals.css).
export default function Beams({ label }: { label?: string }) {
  return (
    <div aria-hidden="true" className="relative mx-auto max-w-7xl px-6 lg:px-10">
      <div className="relative h-px overflow-visible bg-hairline">
        <span className="beam-dot absolute top-1/2 left-0 size-2 -translate-y-1/2 rounded-full bg-accent" />
      </div>
      {label ? (
        <p className="pt-3 text-center text-[0.6875rem] font-semibold tracking-[0.3em] text-muted uppercase">
          {label}
        </p>
      ) : null}
    </div>
  );
}
