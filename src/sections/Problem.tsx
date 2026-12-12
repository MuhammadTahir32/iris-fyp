import { AnimatePresence, m } from "motion/react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Crowd } from "../components/ui/crowd";
import { PROBLEM, SOURCE, STATS } from "../content/problem";
import { SECTION_IDS } from "../content/site";
import { prefersReducedMotion } from "../lib/scroll";

// The problem page (docs/REDESIGN_PLAN.md §5): the section is pinned for ~3 screens of scrolling; each third
// brings in the next WHO figure (count-up + fade, 1/3 indicator) above a walking crowd. All three figures are
// also in a screen-reader list, so nothing depends on scrolling. Reduced motion: no pinning, three figures
// side by side, a still crowd. Phones: the intro text follows the pinned area so the figure has room.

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
      <p className="body-lg mt-8 max-w-[40ch]">{stat.text}</p>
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
      const progress = pinned > 0 ? Math.min(1, Math.max(0, -box.top / pinned)) : 0;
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

  const intro = (
    <>
      <p className="body-lg">{PROBLEM.lead}</p>
      <p className="body-md">{PROBLEM.body}</p>
    </>
  );

  return (
    <>
      <section
        ref={section}
        id={SECTION_IDS.problem}
        tabIndex={-1}
        aria-labelledby="problem-heading"
        className={`relative scroll-mt-64 bg-surface-200 outline-none ${reduced ? "" : "h-[300svh]"}`}
      >
        <div
          className={
            reduced
              ? "relative flex min-h-[calc(100svh-64px)] flex-col overflow-hidden"
              : "sticky top-64 flex h-[calc(100svh-64px)] flex-col overflow-hidden"
          }
        >
          <div className="page-x relative z-10 pt-48 md:pt-64 lg:pt-80">
            <h2 id="problem-heading" className="heading-lg max-w-[24ch]">
              {PROBLEM.title}
            </h2>
            <div className="mt-24 hidden max-w-[110ch] gap-24 lg:grid lg:grid-cols-2 lg:gap-64">{intro}</div>

            {/* All figures for screen readers; the animated display below is decorative. */}
            <ul className="sr-only">
              {STATS.map((s) => (
                <li key={s.value}>
                  {s.value} {s.text}
                </li>
              ))}
            </ul>

            {reduced ? (
              <div aria-hidden="true" className="mt-32 grid gap-24 md:grid-cols-3 md:gap-48">
                {STATS.map((s, i) => (
                  <div key={s.value} className="border-t border-border pt-16">
                    <Figure index={i} animate={false} />
                  </div>
                ))}
              </div>
            ) : (
              <div aria-hidden="true" className="mt-32 flex items-start gap-24 md:mt-40 md:gap-40">
                <div className="flex shrink-0 flex-col gap-8 pt-12" title={`Figure ${index + 1} of ${STATS.length}`}>
                  {STATS.map((s, i) => (
                    <span
                      key={s.value}
                      className={`block h-24 w-[3px] transition-colors duration-250 ease-out ${i === index ? "bg-accent" : "bg-border"}`}
                    />
                  ))}
                </div>
                <div className="min-h-[9.5rem] md:min-h-[10.5rem]">
                  <p className="label text-ink-muted">
                    {index + 1} / {STATS.length}
                  </p>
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

          <Crowd
            running={onScreen}
            started={seen}
            className="absolute inset-x-0 bottom-0 h-[36%] md:h-[40%] lg:h-[42%]"
          />
        </div>
      </section>

      {/* Phones and tablets: the intro paragraphs follow the pinned area (on desktop they sit above the figure). */}
      <div className="page-x flex flex-col gap-16 bg-surface-200 py-48 lg:hidden">{intro}</div>
    </>
  );
}
