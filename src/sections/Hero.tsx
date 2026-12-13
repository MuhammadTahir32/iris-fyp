import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type PointerEvent } from "react";
import { AnchorLink } from "../components/AnchorLink";
import { HeroGate } from "../components/HeroGate";
import { Container } from "../components/Section";
import type { EyeLayout, EyeScene } from "../components/ui/eye-scene";
import { CTA, SITE } from "../content/site";
import { prefersReducedMotion } from "../lib/scroll";
import { buttonPrimary, buttonSecondary } from "../lib/ui";

// Hero (docs/REDESIGN_PLAN.md §5): always dark. On every visit the "Hey IRIS!" gate covers the page;
// opening it parts the eyelids of a Three.js eye that fills the whole hero, then the text rises in.
// The prerendered HTML keeps the full hero text for search engines and no-JS visitors.

/** Where the eye sits: right of the text on wide screens, above it on phones. */
function eyeLayout(w: number, h: number): EyeLayout {
  if (w >= 1024) return { cx: 0.7, cy: 0.52, r: 0.36, dim: 1 };
  if (w >= 768) return { cx: 0.62, cy: 0.46, r: 0.3, dim: 0.75 };
  return { cx: 0.5, cy: 0.165, r: Math.min((0.42 * w) / h, 0.2), dim: 0.7 };
}

/** false in the prerendered HTML and during hydration, true once running in the browser. */
const noSubscribe = () => () => {};
const useInBrowser = () =>
  useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false,
  );

export function Hero() {
  const section = useRef<HTMLElement>(null);
  const eyeHost = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement | null>(null);
  const scene = useRef<EyeScene | null>(null);
  const progress = useRef({ open: 0, mist: 0 });
  const gsapModule = useRef<Promise<typeof import("gsap")> | null>(null);
  const inBrowser = useInBrowser();
  const [opened, setOpened] = useState(false);
  const gateShown = inBrowser && !opened;
  const reduced = useRef(false);

  // The gate shows on every visit once the page runs in the browser; start fetching GSAP for the opening.
  useEffect(() => {
    reduced.current = prefersReducedMotion();
    if (!reduced.current) gsapModule.current = import("gsap");
    // The gate opens onto the hero, so don't let the browser restore an old scroll position behind it
    // (links to a section, e.g. #team, still land on that section).
    if (!location.hash) {
      history.scrollRestoration = "manual";
      window.scrollTo(0, 0);
    }
  }, []);

  // Load three.js + the eye on the visitor's first sign of intent (pointer, touch, scroll or key), which nearly
  // always comes before they open the gate. Loading on intent keeps the 3D work off the page-load main thread
  // (Lighthouse TBT ~600ms otherwise). If the gate opens first, the eye fades in as soon as it is ready.
  // Rendering runs only while the hero is visible.
  useEffect(() => {
    let disposed = false;
    let requested = false;
    let observer: IntersectionObserver | undefined;
    let visible = true;
    const onVisibility = () => {
      const s = scene.current;
      if (!s || reduced.current) return;
      if (visible && document.visibilityState === "visible") s.start();
      else s.stop();
    };

    const INTENT = ["pointermove", "pointerdown", "keydown", "touchstart", "wheel"] as const;
    const load = () => {
      if (requested) return;
      requested = true;
      INTENT.forEach((type) => window.removeEventListener(type, load));
      import("../components/ui/eye-scene").then(({ createEyeScene }) => {
        const host = eyeHost.current;
        const root = section.current;
        if (disposed || !host || !root) return;
        const css = getComputedStyle(root);
        const token = (name: string) => css.getPropertyValue(name).trim();
        const s = createEyeScene(
          host,
          {
            bg: token("--surface-100"),
            sclera: token("--surface-200"),
            accent: token("--accent"),
            light: token("--ink"),
          },
          eyeLayout,
        );
        if (!s) return;
        scene.current = s;
        host.dataset.ready = ""; // fades the canvas in (see className below)
        s.setOpen(progress.current.open);
        s.setMist(progress.current.mist);
        if (reduced.current) {
          s.renderOnce();
          return;
        }
        observer = new IntersectionObserver(([entry]) => {
          visible = !!entry?.isIntersecting;
          onVisibility();
        });
        observer.observe(root);
        document.addEventListener("visibilitychange", onVisibility);
        onVisibility();
      });
    };
    INTENT.forEach((type) => window.addEventListener(type, load, { passive: true }));

    return () => {
      disposed = true;
      INTENT.forEach((type) => window.removeEventListener(type, load));
      observer?.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  // Only touches refs, so it is stable.
  const setProgress = useCallback((open: number, mist: number) => {
    progress.current = { open, mist };
    scene.current?.setOpen(open);
    scene.current?.setMist(mist);
  }, []);

  const open = useCallback(
    async (instant: boolean) => {
      const html = document.documentElement;
      const root = section.current;
      const done = () => setOpened(true);

      if (instant || reduced.current || !gsapModule.current) {
        setProgress(1, 1);
        if (reduced.current) scene.current?.renderOnce();
        html.classList.add("gate-done");
        done();
        return;
      }

      const { gsap } = await gsapModule.current;
      const items = root?.querySelectorAll<HTMLElement>("[data-hero-item]") ?? [];
      gsap.set(items, { autoAlpha: 0, y: 16 });
      html.classList.add("gate-done");
      const state = { ...progress.current };
      gsap
        .timeline()
        .to(dialog.current, { autoAlpha: 0, duration: 0.35, ease: "power1.in", onComplete: done })
        .to(
          state,
          { open: 1, mist: 1, duration: 1.1, ease: "power2.out", onUpdate: () => setProgress(state.open, state.mist) },
          0.2,
        )
        .to(
          items,
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.5,
            stagger: 0.08,
            ease: "power2.out",
            clearProps: "transform,opacity,visibility",
          },
          0.85,
        );
    },
    [setProgress],
  );

  // Once the gate (and its dialog) is gone, continue keyboard / screen-reader focus from the hero.
  useEffect(() => {
    if (opened) section.current?.focus({ preventScroll: true });
  }, [opened]);

  // The pupil follows the cursor; on touch screens it follows the finger while touching, then drifts.
  const look = (e: PointerEvent<HTMLElement>) => {
    if (reduced.current || gateShown) return;
    if (e.pointerType !== "mouse" && e.buttons === 0) return;
    const box = e.currentTarget.getBoundingClientRect();
    scene.current?.setLook({
      x: ((e.clientX - box.left) / box.width) * 2 - 1,
      y: -(((e.clientY - box.top) / box.height) * 2 - 1),
    });
  };
  const release = () => scene.current?.setLook(null);

  return (
    <section
      ref={section}
      id="top"
      tabIndex={-1}
      aria-labelledby="hero-heading"
      data-hero-dark=""
      data-theme="dark"
      onPointerMove={look}
      onPointerDown={look}
      onPointerLeave={release}
      onPointerUp={(e) => e.pointerType !== "mouse" && release()}
      onPointerCancel={release}
      className="relative isolate -mt-64 flex min-h-svh flex-col justify-center overflow-hidden bg-surface-100 pt-64 text-ink outline-none"
    >
      <div
        ref={eyeHost}
        aria-hidden="true"
        className="absolute inset-0 -z-10 opacity-0 transition-opacity duration-500 ease-out data-ready:opacity-100"
      />

      <Container className="py-32 md:py-96">
        {/* Phones: the eye sits in the top sixth, so the headline, line and both buttons fit the first screen. */}
        <div className="max-md:pt-[15svh] lg:max-w-[52%]">
          <h1 id="hero-heading" data-hero-item className="display-xl max-w-[20ch]">
            Smart glasses built to help people living with dementia recognise family and get through the day.
          </h1>
          <p data-hero-item className="body-lg mt-16 max-w-[56ch] md:mt-24">
            A camera, one button and a bone-conduction speaker on the glasses. The wearer's phone does the thinking and
            speaks back. Built at {SITE.place}.
          </p>
          <div data-hero-item className="mt-32 flex flex-col gap-12 md:mt-40 md:flex-row">
            <AnchorLink to={CTA.contact.id} className={buttonPrimary}>
              {CTA.contact.label}
            </AnchorLink>
            <AnchorLink to={CTA.waitlist.id} className={buttonSecondary}>
              {CTA.waitlist.label}
            </AnchorLink>
          </div>
        </div>
      </Container>

      {/* Static dark cover in the prerendered HTML, shown only when JS runs (html.js-gate) until React opens the
          real gate; a CSS fallback lifts it if the app never starts. */}
      <div aria-hidden="true" className="gate-cover">
        {/* A still of the gate's first frame (empty label with its cursor, and "Skip intro"), so the page's first
            paint already shows the gate; the real dialog opens exactly on top of it. */}
        <div className="flex h-full flex-col items-center justify-center gap-32 px-16">
          <span className="heading-sm min-w-[12ch] rounded-6 border border-accent bg-surface-100 px-32 py-16 gate-label text-accent">
            <span className="gate-caret ml-2 inline-block h-[1em] w-[0.55ch] translate-y-[0.12em] bg-accent" />
          </span>
          {/* A disabled button, not a span, so it measures exactly like the real one (keeps it the largest paint). */}
          <button
            type="button"
            disabled
            tabIndex={-1}
            className="caption rounded-4 px-8 py-4 text-ink-muted underline underline-offset-4"
          >
            Skip intro
          </button>
        </div>
      </div>
      {gateShown && (
        <HeroGate
          onOpen={open}
          onDialog={(el) => {
            dialog.current = el;
          }}
        />
      )}
    </section>
  );
}
