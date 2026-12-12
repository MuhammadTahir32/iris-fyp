import { AnimatePresence, m } from "motion/react";
import { House, MapPinned, Pill, ScanFace, ScanText, UtensilsCrossed, WifiOff } from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import type { Feature, FeatureId } from "../../content/features";
import { StatusBadge } from "../StatusBadge";
import type { EyeScene } from "./eye-scene";

// The six-features orbit (docs/REDESIGN_PLAN.md §5, "Six things it helps with"), adapted from the brief's
// radial orbital timeline. The same Three.js eye as the hero, smaller and on the page background, sits at
// the centre and turns to look at the feature in focus. The six features ride a tilted ring that turns
// slowly and pauses on hover, focus or selection. Choosing one turns the ring to bring it to the front and
// opens its card. No energy bars, no gradients. Loaded as its own chunk; reduced motion gets the plain list.

const ICONS: Record<FeatureId, typeof House> = {
  recognise: ScanFace,
  medication: Pill,
  meals: UtensilsCrossed,
  home: House,
  scenes: ScanText,
  zone: MapPinned,
};

const NODE = 48; // node circle, px (space-48)
const SPIN = 6; // degrees per second while idle: one turn a minute
const FRONT = 90; // screen angle of the front of the ring (bottom, nearest the viewer)

type Geometry = { w: number; h: number; cx: number; cy: number; rx: number; ry: number; eye: number };

function geometryFor(w: number): Geometry {
  const rx = Math.min(w * 0.4, w / 2 - 56); // room for a label either side
  const ry = rx * (w < 600 ? 0.78 : 0.6); // tilted toward the viewer; rounder on phones, where width is short
  const top = 88; // room above the back node for its label
  const h = Math.round(top + 2 * ry + 96); // and below the front node for its label
  return { w, h, cx: w / 2, cy: top + ry, rx, ry, eye: Math.min(w * (w < 600 ? 0.34 : 0.4), ry * 1.7) };
}

const mod = (a: number) => ((a % 360) + 360) % 360;
/** Shortest signed turn from a to b, in degrees. */
const turn = (a: number, b: number) => ((((b - a) % 360) + 540) % 360) - 180;

export default function FeatureOrbit({ features }: { features: Feature[] }) {
  const cardId = useId();
  const stage = useRef<HTMLDivElement>(null);
  const eyeHost = useRef<HTMLDivElement>(null);
  const darkProbe = useRef<HTMLSpanElement>(null);
  const nodes = useRef<(HTMLButtonElement | null)[]>([]);
  const cardHeading = useRef<HTMLHeadingElement>(null);

  const [selected, setSelected] = useState<FeatureId | null>(null);
  const [geo, setGeo] = useState<Geometry>(() => geometryFor(320)); // smallest phone until measured, so it never overflows

  // Live values read by the animation loop (no React re-render per frame).
  const live = useRef({ base: -90, target: null as number | null, hover: false, focus: false, look: -1 });
  const sel = useRef<number>(-1);
  const geoRef = useRef(geo);
  /** Places the nodes for the current angle and size; set by the loop effect, also called on resize. */
  const placeRef = useRef<() => void>(() => {});
  const scene = useRef<EyeScene | null>(null);

  const step = 360 / features.length;

  const select = useCallback(
    (id: FeatureId | null) => {
      setSelected(id);
      const i = id ? features.findIndex((f) => f.id === id) : -1;
      sel.current = i;
      const L = live.current;
      L.target = i >= 0 ? L.base + turn(L.base + i * step, FRONT) : null;
    },
    [features, step],
  );

  // Size the ring from the stage width.
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const g = geometryFor(el.clientWidth);
      geoRef.current = g;
      placeRef.current(); // also while off screen, so the ring never overflows at its placeholder size
      setGeo(g);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // The loop: turn the ring, place the nodes, point the eye. Runs only while the orbit is on screen.
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    let raf = 0;
    let last = 0;
    let onScreen = false;

    const place = () => {
      const g = geoRef.current;
      const L = live.current;
      nodes.current.forEach((node, i) => {
        if (!node) return;
        const a = ((L.base + i * step) * Math.PI) / 180;
        const depth = Math.sin(a); // 1 = front, -1 = back
        const x = g.cx + g.rx * Math.cos(a) - NODE / 2;
        const y = g.cy + g.ry * depth - NODE / 2;
        const s = 0.86 + 0.14 * ((depth + 1) / 2);
        node.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${s.toFixed(3)})`;
        node.style.zIndex = depth > 0 ? "30" : "10"; // the eye sits at 20: back nodes pass behind it
        // Labels of the back nodes sit above them, away from the eye.
        if (depth < -0.25) node.dataset.back = "";
        else delete node.dataset.back;
      });
      // The eye looks at the chosen feature, else the one under the pointer or focus, else drifts.
      const i = sel.current >= 0 ? sel.current : L.look;
      if (scene.current) {
        if (i >= 0) {
          const a = ((L.base + i * step) * Math.PI) / 180;
          scene.current.setLook({ x: Math.cos(a) * 1.2, y: -Math.sin(a) * 1.1 });
        } else scene.current.setLook(null);
      }
    };

    const frame = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      const L = live.current;
      if (L.target !== null) {
        const d = L.target - L.base;
        L.base = Math.abs(d) < 0.05 ? L.target : L.base + d * (1 - Math.exp(-dt * 6));
      } else if (!L.hover && !L.focus) {
        L.base = mod(L.base + SPIN * dt);
      }
      place();
      raf = requestAnimationFrame(frame);
    };

    const sync = () => {
      const run = onScreen && document.visibilityState === "visible";
      if (run && !raf) {
        last = 0;
        raf = requestAnimationFrame(frame);
        scene.current?.start();
      } else if (!run && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
        scene.current?.stop();
      }
    };

    placeRef.current = place;
    place();
    const io = new IntersectionObserver(([e]) => {
      onScreen = !!e?.isIntersecting;
      sync();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", sync);

    // The eye (three.js, a separate chunk) loads when the orbit comes near the screen.
    let disposed = false;
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return;
        near.disconnect();
        import("./eye-scene").then(({ createEyeScene }) => {
          const host = eyeHost.current;
          const probe = darkProbe.current;
          if (disposed || !host || !probe) return;
          const css = getComputedStyle(probe);
          const token = (name: string) => css.getPropertyValue(name).trim();
          const s = createEyeScene(
            host,
            {
              bg: token("--surface-100"),
              sclera: token("--surface-200"),
              accent: token("--accent"),
              light: token("--ink"),
            },
            () => ({ cx: 0.5, cy: 0.5, r: 0.4, dim: 1 }),
            { transparent: true },
          );
          if (!s) return;
          scene.current = s;
          s.setMist(0);
          host.dataset.ready = "";
          // Open the lids over 0.8 s.
          const t0 = performance.now();
          const open = (now: number) => {
            const p = Math.min(1, (now - t0) / 800);
            s.setOpen(1 - (1 - p) ** 3);
            if (p < 1 && !disposed) requestAnimationFrame(open);
          };
          requestAnimationFrame(open);
          if (raf) s.start();
        });
      },
      { rootMargin: "300px 0px" },
    );
    near.observe(el);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      near.disconnect();
      document.removeEventListener("visibilitychange", sync);
      scene.current?.dispose();
      scene.current = null;
    };
  }, [step]);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = nodes.current.findIndex((n) => n === document.activeElement);
    if (e.key === "Escape" && selected) {
      e.preventDefault();
      const j = features.findIndex((f) => f.id === selected);
      select(null);
      nodes.current[j]?.focus();
      return;
    }
    if (i < 0) return;
    const dir =
      e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    nodes.current[(i + dir + features.length) % features.length]?.focus();
  };

  const current = features.find((f) => f.id === selected) ?? null;

  return (
    <div className="mt-24 grid items-center gap-32 md:mt-48 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-64">
      {/* Reads the dark tokens for the eye: the eye is the same dark glossy eye in both themes. */}
      <span ref={darkProbe} data-theme="dark" hidden />

      {/* oxlint-disable-next-line jsx-a11y/no-static-element-interactions -- keyboard and pointer helpers for the buttons inside; every action is also on a button */}
      <div
        ref={stage}
        className="relative w-full select-none"
        style={{ height: geo.h }}
        onKeyDown={onKeyDown}
        onPointerEnter={() => (live.current.hover = true)}
        onPointerLeave={() => {
          live.current.hover = false;
          live.current.look = -1;
        }}
        onFocus={() => (live.current.focus = true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            live.current.focus = false;
            live.current.look = -1;
          }
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget && selected) select(null);
        }}
      >
        {/* The ring, tilted. Decorative. */}
        <svg aria-hidden="true" className="pointer-events-none absolute inset-0 size-full overflow-visible">
          <ellipse
            cx={geo.cx}
            cy={geo.cy}
            rx={geo.rx}
            ry={geo.ry}
            className="fill-none stroke-border"
            strokeWidth={1}
          />
          <ellipse
            cx={geo.cx}
            cy={geo.cy}
            rx={geo.rx * 0.72}
            ry={geo.ry * 0.72}
            className="fill-none stroke-border"
            strokeWidth={1}
            strokeDasharray="2 6"
          />
        </svg>

        <div
          ref={eyeHost}
          aria-hidden="true"
          className="pointer-events-none absolute z-20 opacity-0 transition-opacity duration-500 data-ready:opacity-100"
          style={{ width: geo.eye, height: geo.eye, left: geo.cx - geo.eye / 2, top: geo.cy - geo.eye / 2 }}
        />

        <ul aria-label="The six features" className="contents">
          {features.map((f, i) => {
            const Icon = ICONS[f.id];
            const on = selected === f.id;
            const related = !!current?.related.includes(f.id);
            return (
              <li key={f.id} className="contents">
                <button
                  ref={(el) => {
                    nodes.current[i] = el;
                  }}
                  type="button"
                  aria-label={f.name}
                  aria-pressed={on}
                  aria-controls={cardId}
                  onClick={() => select(on ? null : f.id)}
                  onPointerEnter={() => (live.current.look = i)}
                  onFocus={() => (live.current.look = i)}
                  className="group absolute top-0 left-0 flex size-48 cursor-pointer items-center justify-center rounded-full outline-none will-change-transform"
                  style={{ transform: "translate3d(-999px, 0, 0)" }}
                >
                  <span
                    className={`flex size-48 items-center justify-center rounded-full border transition-[background-color,border-color,color,box-shadow] duration-150 ease-out group-focus-visible:ring-2 group-focus-visible:ring-focus-ring group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-surface-200 ${
                      on
                        ? "border-accent bg-accent text-on-accent shadow-md"
                        : related
                          ? "border-accent border-dashed bg-surface-100 text-accent"
                          : "border-border bg-surface-100 text-accent group-hover:border-accent group-hover:shadow-md"
                    }`}
                  >
                    <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <span
                    aria-hidden="true"
                    className={`label absolute top-full mt-8 w-[112px] text-center text-balance group-data-back:top-auto group-data-back:bottom-full group-data-back:mt-0 group-data-back:mb-8 ${on ? "text-accent" : "text-ink"}`}
                  >
                    {f.short}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div id={cardId} role="region" aria-label="Feature details" className="min-h-[320px] lg:min-h-[400px]">
        <p aria-live="polite" className="sr-only">
          {current ? `Showing ${current.name}.` : ""}
        </p>
        <AnimatePresence mode="wait" initial={false}>
          {current ? (
            <m.article
              key={current.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0, transition: { duration: 0.25, ease: [0, 0, 0.2, 1] } }}
              exit={{ opacity: 0, y: -4, transition: { duration: 0.15, ease: [0.4, 0, 1, 1] } }}
              className="flex flex-col rounded-8 border border-border bg-surface-100 p-24 shadow-md lg:p-32"
            >
              <div className="flex items-center justify-between gap-16">
                <StatusBadge status={current.status} />
                <span className="caption text-ink-muted tabular-nums">
                  {features.indexOf(current) + 1} of {features.length}
                </span>
              </div>
              <h3 ref={cardHeading} tabIndex={-1} className="heading-md mt-16 outline-none">
                {current.name}
              </h3>
              <p className="body-md mt-12">{current.description}</p>
              <figure className="m-0 mt-24 rounded-8 bg-surface-200 px-16 py-12">
                <figcaption className="caption text-ink-muted">What the wearer hears</figcaption>
                <blockquote className="body-md m-0 mt-4 font-medium text-accent">“{current.hears}”</blockquote>
              </figure>
              <p className="caption mt-16 flex items-center gap-8 text-ink-muted">
                <WifiOff size={16} strokeWidth={1.75} aria-hidden="true" className="shrink-0 text-accent" />
                {current.offline}
              </p>
              {current.related.length > 0 && (
                <div className="mt-24 border-t border-border pt-16">
                  <h4 className="label text-ink-muted">Works with</h4>
                  <ul className="mt-8 flex flex-wrap gap-8">
                    {current.related.map((id) => {
                      const r = features.find((f) => f.id === id);
                      if (!r) return null;
                      const RIcon = ICONS[id];
                      return (
                        <li key={id}>
                          <button
                            type="button"
                            onClick={() => {
                              select(id);
                              // The card is replaced, so keep keyboard users at its new heading.
                              requestAnimationFrame(() => setTimeout(() => cardHeading.current?.focus(), 200));
                            }}
                            className="label inline-flex min-h-40 cursor-pointer items-center gap-8 rounded-4 border border-border px-12 py-4 transition-colors duration-150 ease-out hover:border-accent hover:text-accent"
                          >
                            <RIcon size={16} strokeWidth={1.75} aria-hidden="true" className="text-accent" />
                            {r.name}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </m.article>
          ) : (
            <m.div
              key="hint"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { duration: 0.25 } }}
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
              className="flex flex-col gap-16 border-l-2 border-accent py-8 pl-24"
            >
              <p className="heading-sm">Choose a feature on the ring.</p>
              <p className="body-md text-ink-muted">
                Each one shows what it does, what the wearer hears, how it works without internet and which features it
                works with.
              </p>
              <ul className="mt-8 flex flex-col gap-8">
                {features.map((f) => (
                  <li
                    key={f.id}
                    className="body-sm flex items-center justify-between gap-16 border-b border-border pb-8"
                  >
                    <span>{f.name}</span>
                    <StatusBadge status={f.status} />
                  </li>
                ))}
              </ul>
            </m.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
