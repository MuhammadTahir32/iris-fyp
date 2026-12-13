import { AnimatePresence, m } from "motion/react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Crowd } from "../components/ui/crowd";
import { PROBLEM, SOURCE, STATS } from "../content/problem";
import { SECTION_IDS } from "../content/site";
import { prefersReducedMotion } from "../lib/scroll";

// The problem page (docs/REDESIGN_PLAN.md §5, revised 2026-12-13): no visible title or intro text; the WHO
// figures are one big centred block above a walking crowd. The section is pinned while you scroll about 40% of a
// screen per figure; each step brings in the next figure (count-up + fade, 1/3 indicator). All three figures are
// also in a screen-reader list, so nothing depends on scrolling. Reduced motion: no pinning, the three figures
// side by side, a still crowd.

const noSubscribe = () => () => {};
const useReducedMotion = () => useSyncExternalStore(noSubscribe, prefersReducedMotion, () => false);
const EASE_OUT = [0, 0, 0.2, 1] as const;

function useCountUp(target: number, run: boolean) {
  const [value, setValue] = useState(target);
  useEffect(() => {
    if (!run) return;
    let raf = 0;
    const start = performance.now();
    const step = (now: number) => {
      const k = Math.min(1, (now - start) / 700);
      setValue(Math.round(target * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, run]);
  return value;
}

function Figure({ index, animate }: { index: number; animate: boolean }) {
  const stat = STATS[index]!;
  const n = useCountUp(stat.count, animate);
  return (
    <>
      <p className="display-lg text-accent">
        {stat.prefix}
        {n}
        {stat.suffix}
      </p>
      <p className="heading-sm mx-auto mt-16 max-w-[32ch] font-normal text-ink">{stat.text}</p>
    </>
  );
}

function SourceLink() {
  return (
    <p className="caption text-ink-muted">
      Source:{" "}
      <a href={SOURCE.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
        {SOURCE.label}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    </p>
  );
}

export function Problem() {
  const section = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [onScreen, setOnScreen] = useState(false);
  const [seen, setSeen] = useState(false); // latches: build the crowd the first time the section comes near

  // Which figure: the share of the pinned scroll distance already scrolled, in thirds.
  useEffect(() => {
    if (reduced) return;
    const update = () => {
      const el = section.current;
      if (!el) return;
      const box = el.getBoundingClientRect();
      const pinned = box.height - (window.innerHeight - 64);
      // 0 when the section pins under the nav (top = 64), 1 when it lets go.
      const progress = pinned > 0 ? Math.min(1, Math.max(0, (64 - box.top) / pinned)) : 0;
      setIndex(Math.min(STATS.length - 1, Math.floor(progress * STATS.length)));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [reduced]);

  // The crowd walks only while the section is (nearly) on screen.
  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        const on = !!entry?.isIntersecting;
        setOnScreen(on);
        if (on) setSeen(true);
      },
      { rootMargin: "200px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section
      ref={section}
      id={SECTION_IDS.problem}
      tabIndex={-1}
      aria-labelledby="problem-heading"
      className={`relative scroll-mt-64 bg-surface-200 outline-none ${reduced ? "" : "h-[220svh]"}`}
    >
      <div
        className={
          reduced
            ? "relative flex min-h-[calc(100svh-64px)] flex-col overflow-hidden"
            : "sticky top-64 flex h-[calc(100svh-64px)] flex-col overflow-hidden"
        }
      >
        <div className="page-x relative z-10 flex h-[52%] flex-col items-center justify-center pt-24 text-center md:pt-32">
          <h2 id="problem-heading" className="sr-only">
            {PROBLEM.title}
          </h2>

          {/* All figures for screen readers; the animated display below is decorative. */}
          <ul className="sr-only">
            {STATS.map((s) => (
              <li key={s.value}>
                {s.value} {s.text}
              </li>
            ))}
          </ul>

          {reduced ? (
            <div aria-hidden="true" className="grid w-full gap-24 md:grid-cols-3 md:gap-48">
              {STATS.map((s, i) => (
                <div key={s.value} className="border-t border-border pt-16">
                  <Figure index={i} animate={false} />
                </div>
              ))}
            </div>
          ) : (
            <div aria-hidden="true" className="flex w-full flex-col items-center">
              {/* Where you are: 1 / 3 and a bar per figure. */}
              <div className="flex items-center gap-12" title={`Figure ${index + 1} of ${STATS.length}`}>
                <span className="label text-ink-muted tabular-nums">
                  {index + 1} / {STATS.length}
                </span>
                <span className="flex gap-4">
                  {STATS.map((s, i) => (
                    <span
                      key={s.value}
                      className={`block h-4 w-24 rounded-full transition-colors duration-250 ease-out ${i === index ? "bg-accent" : "bg-border"}`}
                    />
                  ))}
                </span>
              </div>
              <div className="mt-16 min-h-[10rem] w-full md:min-h-[11rem]">
                <AnimatePresence mode="wait" initial={false}>
                  <m.div
                    key={index}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE_OUT } }}
                    exit={{ opacity: 0, y: -12, transition: { duration: 0.2, ease: [0.4, 0, 1, 1] } }}
                  >
                    <Figure index={index} animate />
                  </m.div>
                </AnimatePresence>
              </div>
            </div>
          )}
          <div className="mt-16">
            <SourceLink />
          </div>
        </div>

        <Crowd running={onScreen} started={seen} className="absolute inset-x-0 bottom-0 h-[48%]" />
      </div>
    </section>
  );
}
