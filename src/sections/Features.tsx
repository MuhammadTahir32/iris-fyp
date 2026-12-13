import { House, MapPinned, Pill, ScanFace, ScanText, UtensilsCrossed, WifiOff } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { StatusBadge } from "../components/StatusBadge";
import { FEATURES, FEATURES_INTRO, type FeatureId } from "../content/features";
import { SECTION_IDS } from "../content/site";
import { prefersReducedMotion } from "../lib/scroll";
import "../styles/feature-cards.css";

// "Six things it helps with" (docs/REDESIGN_PLAN.md §5, revised 2026-12-13), adapted from the brief's display
// cards: only the six feature cards, stacked diagonally and centred, no visible title or intro (the title stays
// for screen readers and the nav). Resting cards are slanted and greyed; one at a time rises, straightens, comes
// to the front in full colour and lights up in its own hue, far enough to read everything on it. They take turns
// on their own every few seconds while the section is on screen; hover, keyboard focus or a tap takes over.
// Reduced motion: no turns on their own, changes are instant. Styles in src/styles/feature-cards.css.

const ICONS: Record<FeatureId, typeof House> = {
  recognise: ScanFace,
  medication: Pill,
  meals: UtensilsCrossed,
  home: House,
  scenes: ScanText,
  zone: MapPinned,
};

const EVERY = 4500; // ms between cards rising on their own
const HOLD = 10_000; // ms the visitor's choice stays before the cards take turns again

const noSubscribe = () => () => {};
const useReducedMotion = () => useSyncExternalStore(noSubscribe, prefersReducedMotion, () => false);

export function Features() {
  const reduced = useReducedMotion();
  const stack = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const heldUntil = useRef(0);

  const choose = (i: number) => {
    heldUntil.current = performance.now() + HOLD;
    setActive(i);
  };

  useEffect(() => {
    const el = stack.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOnScreen(!!e?.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Take turns while on screen, not hovered, and not just chosen by the visitor.
  useEffect(() => {
    if (reduced || !onScreen || hovered) return;
    const id = window.setInterval(() => {
      if (performance.now() < heldUntil.current) return;
      if (stack.current?.contains(document.activeElement)) return; // keyboard users stay where they are
      setActive((a) => (a + 1) % FEATURES.length);
    }, EVERY);
    return () => window.clearInterval(id);
  }, [reduced, onScreen, hovered]);

  return (
    <section
      id={SECTION_IDS.features}
      tabIndex={-1}
      aria-labelledby="features-heading"
      className="screen-section scroll-mt-64 overflow-hidden bg-surface-200 py-48 outline-none md:py-64"
    >
      <h2 id="features-heading" className="sr-only">
        {FEATURES_INTRO.title}
      </h2>
      <div className="page-x w-full">
        <ul
          ref={stack}
          aria-label={FEATURES_INTRO.title}
          className="fc-stack"
          onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
          onPointerLeave={() => setHovered(false)}
        >
          {FEATURES.map((f, i) => {
            const Icon = ICONS[f.id];
            const on = active === i;
            return (
              <li
                key={f.id}
                className={`fc-card fc-hue-${i} rounded-12 border border-border bg-surface-100 text-ink`}
                style={{ ["--i" as string]: i }}
                data-active={on ? "" : undefined}
                onPointerEnter={(e) => e.pointerType === "mouse" && choose(i)}
              >
                {/* The whole card is the control: click, tap or focus raises it. The text stays plain content. */}
                <button
                  type="button"
                  aria-pressed={on}
                  aria-label={`Show ${f.name}`}
                  onClick={() => choose(i)}
                  onFocus={() => choose(i)}
                  className="absolute inset-0 z-10 cursor-pointer rounded-12 outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-4 focus-visible:ring-offset-surface-200"
                />
                <span aria-hidden="true" className="fc-band absolute inset-x-0 top-0 block h-4 rounded-t-12" />
                <article className="flex flex-col p-24 md:p-32">
                  <div className="flex items-start gap-12">
                    <span className="fc-chip flex size-40 shrink-0 items-center justify-center rounded-8">
                      <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-12 gap-y-4 pt-4">
                      <h3 className="heading-sm">{f.name}</h3>
                      <StatusBadge status={f.status} />
                    </div>
                  </div>
                  <p className="body-sm mt-16">{f.description}</p>
                  <figure className="m-0 mt-16 rounded-8 bg-surface-200 px-16 py-12">
                    <figcaption className="caption text-ink-muted">What the wearer hears</figcaption>
                    <blockquote className="body-sm m-0 mt-4 font-medium text-ink">“{f.hears}”</blockquote>
                  </figure>
                  <p className="caption mt-12 flex items-center gap-8 text-ink-muted">
                    <WifiOff size={16} strokeWidth={1.75} aria-hidden="true" className="shrink-0" />
                    {f.offline}
                  </p>
                </article>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
