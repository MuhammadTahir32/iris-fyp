import { House, MapPinned, Pill, ScanFace, ScanText, UtensilsCrossed } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { StatusBadge } from "../components/StatusBadge";
import { FEATURES, FEATURES_INTRO, type FeatureId } from "../content/features";
import { SECTION_IDS } from "../content/site";
import { prefersReducedMotion } from "../lib/scroll";
import "../styles/feature-cards.css";

// "Six things it helps with" (docs/REDESIGN_PLAN.md §5, revised 2026-12-13), adapted from the brief's display
// cards: only the six feature cards, no visible title or intro (the title stays for screen readers and the nav).
// Two stacks of three, features 1-3 on the left and 4-6 on the right (one above the other on phones), both
// cascading the same way and slanted. Each card behind shows its name, status and its whole description (up to three lines); the step
// between cards is measured so that stays true at every width. One card at a time lifts slightly, keeping its slant
// and place, and lights up in its own colour. They take turns every few seconds while the section is on screen;
// hover, keyboard focus or a tap takes over. Reduced motion: no turns on their own, instant changes.
// The full description and the offline note stay available to screen readers. Styles: src/styles/feature-cards.css.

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

const STACKS = [FEATURES.slice(0, 3), FEATURES.slice(3, 6)];
// px below the description before the next card starts: 12px of air plus the 24px lift (--lift), so a description
// stays readable even while the card in front of it is lifted.
const PEEK_GAP = 12 + 24;

/** Sets the stack's step (--dy) to the tallest "name, status, description" block, so every card behind shows it. */
function useMeasuredStep(ref: React.RefObject<HTMLUListElement | null>) {
  // Layout effect: set before paint, so the stack never shows a wrong step (it doesn't run in the prerender).
  useLayoutEffect(() => {
    const ul = ref.current;
    if (!ul) return;
    const measure = () => {
      let peek = 0;
      for (const card of ul.querySelectorAll<HTMLElement>("[data-peek]")) {
        // Distance from the card's top to the bottom of its description, untransformed.
        peek = Math.max(peek, card.offsetTop + card.offsetHeight);
      }
      if (peek) ul.style.setProperty("--dy", `${Math.ceil(peek + PEEK_GAP)}px`);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(ul);
    return () => ro.disconnect();
  }, [ref]);
}

export function Features() {
  const reduced = useReducedMotion();
  const area = useRef<HTMLDivElement>(null);
  const left = useRef<HTMLUListElement>(null);
  const right = useRef<HTMLUListElement>(null);
  useMeasuredStep(left);
  useMeasuredStep(right);
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const heldUntil = useRef(0);

  const choose = (i: number) => {
    heldUntil.current = performance.now() + HOLD;
    setActive(i);
  };

  useEffect(() => {
    const el = area.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOnScreen(!!e?.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Take turns while on screen, not hovered, and not just chosen by the visitor.
  useEffect(() => {
    if (reduced || !onScreen || hovered) return;
    const id = window.setInterval(() => {
      if (performance.now() < heldUntil.current) return;
      if (area.current?.contains(document.activeElement)) return; // keyboard users stay where they are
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
        <div
          ref={area}
          className="grid items-start gap-32 md:grid-cols-2 md:gap-24 lg:gap-48"
          onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
          onPointerLeave={() => setHovered(false)}
        >
          {STACKS.map((cards, side) => (
            <ul
              key={side}
              ref={side === 0 ? left : right}
              aria-label={side === 0 ? "Features 1 to 3" : "Features 4 to 6"}
              className="fc-stack"
            >
              {cards.map((f, i) => {
                const g = side * 3 + i; // position across the page: also the colour
                const Icon = ICONS[f.id];
                const on = active === g;
                return (
                  <li
                    key={f.id}
                    className={`fc-card fc-hue-${g} rounded-12 border border-border bg-surface-100 text-ink`}
                    style={{ ["--i" as string]: i }}
                    data-active={on ? "" : undefined}
                    onPointerEnter={(e) => e.pointerType === "mouse" && choose(g)}
                  >
                    {/* The whole card is the control: click, tap or focus lifts it. The text stays plain content. */}
                    <button
                      type="button"
                      aria-pressed={on}
                      aria-label={`Show ${f.name}`}
                      onClick={() => choose(g)}
                      onFocus={() => choose(g)}
                      className="absolute inset-0 z-10 cursor-pointer rounded-12 outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-4 focus-visible:ring-offset-surface-200"
                    />
                    <span aria-hidden="true" className="fc-band absolute inset-x-0 top-0 block h-4 rounded-t-12" />
                    <article className="flex flex-col p-24">
                      {/* What every card shows even behind another: name, status, the whole description (up to three lines). */}
                      <div data-peek>
                        <div className="flex items-start gap-12">
                          <span className="fc-chip flex size-40 shrink-0 items-center justify-center rounded-8">
                            <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
                          </span>
                          <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-12 gap-y-4 pt-4">
                            <h3 className="heading-sm">{f.name}</h3>
                            <StatusBadge status={f.status} />
                          </div>
                        </div>
                        <p className="body-sm mt-12 line-clamp-3">{f.description}</p>
                      </div>
                      <figure className="m-0 mt-16 rounded-8 bg-surface-200 px-16 py-12">
                        <figcaption className="caption text-ink-muted">What the wearer hears</figcaption>
                        <blockquote className="body-sm m-0 mt-4 line-clamp-2 font-medium text-ink">
                          “{f.hears}”
                        </blockquote>
                      </figure>
                      <p className="sr-only">{f.offline}</p>
                    </article>
                  </li>
                );
              })}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}
