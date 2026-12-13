import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent } from "react";

// The team lanyard rail (docs/REDESIGN_PLAN.md §5, "Team"), adapted from the brief's TeamLanyardRail.
// Kept: the damped spring physics (badges sway, can be dragged along the rail, pulled down on their cord and
// flipped), keyboard support, reduced motion (everything snaps, nothing swings) and a carousel on narrow
// screens. Changed for the I.R.I.S. design: flat token colours only (no metallic gradients, glare, fake QR
// codes or barcodes), larger badges so the printing is readable, real portraits, and no invented bios.
// Loaded as its own chunk; the prerendered page has the plain team grid.

export type LanyardMember = {
  id: string;
  name: string;
  role: string;
  /** Line under the role on the front. */
  org: string;
  /** Lines printed on the back under the name. */
  back: string[];
  photo?: { avif320: string; webp320: string; avif640: string; webp640: string };
  linkedin?: string;
  /** Badge colour: the brand teal (default) or, for the supervisors, alert orange (docs/REDESIGN_PLAN.md §3). */
  tone?: Tone;
};

type Tone = "accent" | "alert";
/** Full class names per tone (Tailwind only sees whole names): fill, text, and the strap's stitching. */
const TONE: Record<Tone, { bg: string; text: string; stitch: string }> = {
  accent: { bg: "bg-accent", text: "text-accent", stitch: "border-on-accent" },
  alert: { bg: "bg-alert", text: "text-alert", stitch: "border-on-alert" },
};

export type LanyardLabels = {
  caption: string;
  flip: string;
  back: string;
  show: string;
  group: string;
};

const RATIO = 96 / 62;
const REF_W = 124; // the reference badge width every proportion below was drawn at
const MAX_W = 196;
const MIN_RAIL_W = 140;
const EM = 11.2;
const RAIL_PITCH_MIN = 1.16;
const RAIL_PITCH_MAX = 1.5;
const CAROUSEL_PITCH = 1.2;
const GAP = 0.07;
const PERSPECTIVE = 900;
const MAX_STRETCH = 64;
const SWING_K = 28;
const SWING_DAMP = 2.2;
const LAG = 0.12;
const REEL_K = 220;
const REEL_ZETA = 0.5;
const REST_Y = [9, -10, 7, -8, 10, -7, 8, -9];
const REST_Z = [-1.6, 1.2, -2, 1.5, -1, 1.8, -1.3, 2];
const DROPS = [6, 20, 0, 13, 22, 4, 16, 9];

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

function soft(distance: number, max: number) {
  const knee = max * 0.75;
  if (distance <= knee) return distance;
  return knee + (max - knee) * (1 - Math.exp(-(distance - knee) / (max - knee)));
}

function geometry(W: number, count: number) {
  const u = W / REF_W;
  const H = W * RATIO;
  const railR = Math.max(3, 4.2 * u);
  const railY = 14 + railR;
  const ring = 9 * u;
  const pivotY = railY + ring * 0.8;
  const strapW = Math.max(8, 11 * u);
  const crimp = 6 * u;
  const reel = 21 * u;
  const cordRest = 12 * u;
  const clipH = 13 * u;
  const clipW = 30 * u;
  const base = 56 * u;
  const straps = Array.from({ length: count }, (_, i) => base + (DROPS[i % DROPS.length] ?? 0) * u);
  const reelTops = straps.map((len) => pivotY + len + crimp * 0.6);
  const clipTops = reelTops.map((top) => top + reel * 0.82 + cordRest);
  const cardTops = clipTops.map((top) => top + clipH * 0.62);
  const pendulum = cardTops.map((top) => top + H / 2 - pivotY);
  const restLength = pivotY + base + crimp * 0.6 + reel * 0.82 + cordRest + clipH * 0.62 + H / 2 - pivotY;
  const bottom = Math.max(0, ...cardTops.map((top) => top + H));
  return {
    W,
    H,
    u,
    railR,
    railY,
    ring,
    pivotY,
    strapW,
    crimp,
    reel,
    cordRest,
    clipH,
    clipW,
    straps,
    reelTops,
    clipTops,
    cardTops,
    pendulum,
    swingK: pendulum.map((len) => (SWING_K * restLength) / len),
    couple: pendulum.map((len) => (0.25 * 57.3) / len),
    maxStretch: Math.round(MAX_STRETCH * Math.min(1, W / 118)),
    height: Math.ceil(bottom + 16 * u + 8),
  };
}
type Geo = ReturnType<typeof geometry>;

function layoutTargets(width: number, W: number, carousel: boolean, center: number | null, count: number) {
  if (!carousel) {
    const pitch = clamp((width - 40 - W * 0.6) / Math.max(1, count), W * RAIL_PITCH_MIN, W * RAIL_PITCH_MAX);
    const start = width / 2 - (pitch * (count - 1)) / 2;
    return { xs: Array.from({ length: count }, (_, i) => start + i * pitch), total: 0 };
  }
  const pitch = W * CAROUSEL_PITCH;
  const total = pitch * count;
  const cyclic = count > 2 && total >= width + W * 2;
  const c = center ?? 0;
  const xs = Array.from({ length: count }, (_, i) => {
    let k = i - c;
    if (cyclic) {
      k = ((k % count) + count) % count;
      if (k >= count / 2) k -= count;
    }
    return width / 2 + k * pitch;
  });
  return { xs, total: cyclic ? total : 0 };
}

type Sim = {
  x: number[];
  vx: number[];
  px: number[];
  tx: number[];
  sw: number[];
  vsw: number[];
  beta: number[];
  ry: number[];
  vry: number[];
  tr: number[];
  rz: number[];
  vrz: number[];
  tz: number[];
  lift: number[];
  vlift: number[];
  tl: number[];
  pop: number[];
  vpop: number[];
  tp: number[];
  st: number[];
  vst: number[];
  drag: number;
  grab: number;
  pull: number;
  free: number;
  last: number;
  raf: number;
  carousel: boolean | null;
};

function emptySim(): Sim {
  return {
    x: [],
    vx: [],
    px: [],
    tx: [],
    sw: [],
    vsw: [],
    beta: [],
    ry: [],
    vry: [],
    tr: [],
    rz: [],
    vrz: [],
    tz: [],
    lift: [],
    vlift: [],
    tl: [],
    pop: [],
    vpop: [],
    tp: [],
    st: [],
    vst: [],
    drag: -1,
    grab: 0,
    pull: -1,
    free: 0,
    last: 0,
    raf: 0,
    carousel: null,
  };
}
const SIM_KEYS = [
  "x",
  "vx",
  "px",
  "tx",
  "sw",
  "vsw",
  "beta",
  "ry",
  "vry",
  "tr",
  "rz",
  "vrz",
  "tz",
  "lift",
  "vlift",
  "tl",
  "pop",
  "vpop",
  "tp",
  "st",
  "vst",
] as const;

function spring(value: number[], velocity: number[], target: number, i: number, k: number, zeta: number, h: number) {
  const v = velocity[i] ?? 0;
  const x = value[i] ?? 0;
  const next = v + (-k * (x - target) - 2 * zeta * Math.sqrt(k) * v) * h;
  velocity[i] = next;
  value[i] = x + next * h;
}

const badgeWidth = (s: Sim, W: number, i: number) => W * (1 + 0.08 * (s.pop[i] ?? 0));
const minGap = (s: Sim, W: number, a: number, b: number) => (badgeWidth(s, W, a) + badgeWidth(s, W, b)) / 2 + W * GAP;
const stops = (s: Sim, W: number, width: number, count: number) =>
  [W * 0.32 + badgeWidth(s, W, 0) / 2, width - W * 0.32 - badgeWidth(s, W, count - 1) / 2] as const;

function cardEdge(s: Sim, g: Geo, i: number, side: 1 | -1) {
  const theta = ((s.sw[i] ?? 0) * Math.PI) / 180;
  const psi = (((s.beta[i] ?? 0) + (s.rz[i] ?? 0)) * Math.PI) / 180;
  const scale = 1 + 0.08 * (s.pop[i] ?? 0);
  const clipDepth = (g.clipTops[i] ?? 0) + (s.st[i] ?? 0) - 4 * (s.lift[i] ?? 0) - g.pivotY;
  const offset = (g.cardTops[i] ?? 0) - (g.clipTops[i] ?? 0);
  const cx = (s.x[i] ?? 0) - clipDepth * Math.sin(theta);
  const half = (g.W / 2) * scale * Math.cos(psi) * side;
  return [
    cx + half - offset * scale * Math.sin(psi),
    cx + half - (offset + g.H) * scale * Math.sin(psi),
    clipDepth + offset * scale,
    clipDepth + (offset + g.H) * scale,
  ] as const;
}

function LinkedInIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-[1.1em] shrink-0" fill="currentColor">
      <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.36V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" />
    </svg>
  );
}

const LINK_ROW =
  "inline-flex items-center gap-[0.35em] rounded-[0.4em] px-[0.35em] py-[0.2em] text-[0.74em] font-semibold";

/** Top band in the strap colour, with the punched slot for the clip. */
function Band({ tall, tone }: { tall?: boolean; tone: Tone }) {
  return (
    <>
      <span
        aria-hidden="true"
        className={`absolute inset-x-0 top-0 block ${TONE[tone].bg} ${tall ? "h-[4.3em]" : "h-[2.15em]"}`}
      />
      <span
        aria-hidden="true"
        className="absolute top-[0.72em] left-1/2 block h-[0.56em] w-[2.7em] -translate-x-1/2 rounded-full bg-surface-200"
      />
    </>
  );
}

function Silhouette() {
  return (
    <svg aria-hidden="true" viewBox="0 0 40 40" className="size-full text-border">
      <circle cx="20" cy="15" r="7" fill="currentColor" />
      <path d="M6 38c1.5-8 7-12 14-12s12.5 4 14 12z" fill="currentColor" />
    </svg>
  );
}

function BadgeFaces({ item, flipped }: { item: LanyardMember; flipped: boolean }) {
  const p = item.photo;
  const tone = TONE[item.tone ?? "accent"];
  return (
    <>
      <span
        data-face="front"
        aria-hidden={flipped}
        className="absolute inset-0 flex flex-col items-center overflow-hidden rounded-[0.85em] border border-border bg-surface-100 px-[0.8em] pb-[0.8em] text-ink shadow-md [backface-visibility:hidden]"
        style={{ transform: "translateZ(1px)" }}
      >
        <Band tall tone={item.tone ?? "accent"} />
        <span className="relative mt-[2.05em] block size-[5.3em] shrink-0 rounded-full border border-border bg-surface-100 p-[0.2em]">
          <span className="relative block size-full overflow-hidden rounded-full bg-surface-200">
            <Silhouette />
            {p && (
              <picture>
                <source type="image/avif" srcSet={`${p.avif320} 320w, ${p.avif640} 640w`} sizes="120px" />
                <img
                  src={p.webp320}
                  srcSet={`${p.webp320} 320w, ${p.webp640} 640w`}
                  sizes="120px"
                  alt=""
                  width={320}
                  height={320}
                  draggable={false}
                  loading="lazy"
                  decoding="async"
                  className="pointer-events-none absolute inset-0 block size-full object-cover select-none"
                />
              </picture>
            )}
          </span>
        </span>
        <span className="mt-[0.6em] line-clamp-2 block w-full text-center font-display text-[1.08em] leading-tight font-semibold text-balance">
          {item.name}
        </span>
        <span className={`mt-[0.2em] block w-full truncate text-center text-[0.8em] leading-snug ${tone.text}`}>
          {item.role}
        </span>
        <span className="mt-auto block w-full border-t border-dashed border-border pt-[0.55em] text-center text-[0.66em] leading-snug text-ink-muted">
          {item.org}
        </span>
      </span>
      <span
        data-face="back"
        aria-hidden={!flipped}
        className="absolute inset-0 overflow-hidden rounded-[0.85em] border border-border bg-surface-100 text-ink shadow-md [backface-visibility:hidden]"
        style={{ transform: "rotateY(180deg) translateZ(1px)" }}
      >
        <Band tone={item.tone ?? "accent"} />
        <span className="absolute inset-x-[0.85em] top-[2.8em] block">
          <span className="line-clamp-2 block font-display text-[0.95em] leading-tight font-semibold">{item.name}</span>
          <span className={`mt-[0.2em] block text-[0.76em] leading-snug ${tone.text}`}>{item.role}</span>
          {item.back.map((line) => (
            <span key={line} className="mt-[0.5em] block text-[0.7em] leading-snug text-ink-muted">
              {line}
            </span>
          ))}
        </span>
        {item.linkedin && (
          // A picture of the link for the moment the badge turns; the real link is layered on top once it faces you.
          <span
            aria-hidden="true"
            className="absolute bottom-[0.8em] left-[0.6em] transition-opacity duration-150 motion-reduce:transition-none"
            style={{ opacity: "var(--drawn, 1)" }}
          >
            <span className={`${LINK_ROW} ${tone.text}`}>
              <LinkedInIcon />
              LinkedIn
            </span>
          </span>
        )}
      </span>
      {[0, 1].map((side) => (
        <span
          key={side}
          aria-hidden="true"
          className="absolute inset-y-[0.85em] block w-[2px] bg-border"
          style={{ [side ? "right" : "left"]: 0, transform: `translateX(${side ? 1 : -1}px) rotateY(90deg)` }}
        />
      ))}
    </>
  );
}

export default function TeamLanyard({ items, labels }: { items: LanyardMember[]; labels: LanyardLabels }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const count = items.length;
  const stageRef = useRef<HTMLDivElement | null>(null);
  const slots = useRef<(HTMLDivElement | null)[]>([]);
  const swings = useRef<(HTMLSpanElement | null)[]>([]);
  const cords = useRef<(HTMLSpanElement | null)[]>([]);
  const hangs = useRef<(HTMLSpanElement | null)[]>([]);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const flips = useRef<(HTMLSpanElement | null)[]>([]);
  const linkLayers = useRef<(HTMLDivElement | null)[]>([]);
  const sim = useRef(emptySim());
  const [size, setSize] = useState({ width: 0, W: MAX_W, carousel: false });
  const [active, setActiveState] = useState<number | null>(null);
  const [flipped, setFlippedState] = useState<number | null>(null);
  const [focusIndex, setFocusIndex] = useState(0);
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [reduced, setReduced] = useState(false);
  const [seen, setSeen] = useState(false);
  const pendingOpen = useRef(-1);
  const pointer = useRef({
    id: -1,
    index: -1,
    x: 0,
    y: 0,
    mode: "",
    kind: "",
    lastX: 0,
    lastY: 0,
    lastT: 0,
    v: 0,
    swipe: 0,
    hoverX: 0,
    hoverT: 0,
    hoverHit: -1,
  });
  const geo = useMemo(() => geometry(size.W, count), [size.W, count]);
  const live = useRef({ active, flipped, size, geo, reduced, count, carouselIndex: 0, cyclic: false });
  useLayoutEffect(() => {
    live.current = { ...live.current, active, flipped, size, geo, reduced, count };
  });

  const setActive = useCallback((index: number | null) => {
    const L = live.current;
    if (L.active === index) return;
    L.active = index;
    if (index !== null) {
      L.carouselIndex = index;
      setCarouselIndex(index);
    }
    setActiveState(index);
  }, []);

  const setFlipped = useCallback((index: number | null) => {
    const L = live.current;
    if (L.flipped === index) return;
    const old = L.flipped;
    // The LinkedIn link unmounts with the back face: keep keyboard focus on the badge instead of losing it.
    if (old !== null && linkLayers.current[old]?.contains(document.activeElement))
      buttons.current[old]?.focus({ preventScroll: true });
    L.flipped = index;
    setFlippedState(index);
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  // The welcome sway waits until the rail is on screen.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e?.isIntersecting) return;
      setSeen(true);
      io.disconnect();
    });
    io.observe(stage);
    return () => io.disconnect();
  }, []);

  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const measure = (width: number) => {
      const n = Math.max(1, count);
      const railW = Math.min(MAX_W, (width - 40) / (n * RAIL_PITCH_MIN + 0.4));
      const carousel = railW < MIN_RAIL_W;
      const W = Math.round((carousel ? clamp(width * 0.46, 150, 200) : railW) * 4) / 4;
      setSize((old) =>
        Math.abs(old.width - width) < 0.5 && old.carousel === carousel && old.W === W ? old : { width, W, carousel },
      );
    };
    measure(stage.clientWidth);
    const observer = new ResizeObserver((entries) => {
      const box = entries[0];
      if (box) measure(box.contentRect.width);
    });
    observer.observe(stage);
    return () => observer.disconnect();
  }, [count]);

  const paint = useCallback((i: number) => {
    const s = sim.current;
    const g = live.current.geo;
    const slot = slots.current[i];
    if (!slot) return;
    slot.style.transform = `translate3d(${((s.x[i] ?? 0) - g.W / 2).toFixed(2)}px,0,0)`;
    const sw = s.sw[i] ?? 0;
    const swing = swings.current[i];
    if (swing) swing.style.transform = `rotate(${sw.toFixed(3)}deg)`;
    const st = s.st[i] ?? 0;
    const cord = cords.current[i];
    if (cord) cord.style.transform = `scaleY(${Math.max(0.12, (g.cordRest + st) / g.cordRest).toFixed(4)})`;
    const lift = s.lift[i] ?? 0;
    const pop = s.pop[i] ?? 0;
    const hang = hangs.current[i];
    if (hang)
      hang.style.transform = `translate3d(0,${(st - 4 * lift).toFixed(2)}px,0) rotate(${((s.beta[i] ?? 0) - sw + (s.rz[i] ?? 0)).toFixed(3)}deg) scale(${(1 + 0.08 * pop).toFixed(4)})`;
    const ry = s.ry[i] ?? 0;
    const flip = flips.current[i];
    if (flip) flip.style.transform = `perspective(${PERSPECTIVE}px) rotateY(${ry.toFixed(2)}deg)`;
    const layer = linkLayers.current[i];
    // Shown from 9° off the back, kept through the spring overshoot (±24°) so a focused link never blinks out.
    const on = !!layer && Math.abs(ry - 180) < (layer.style.visibility === "visible" ? 24 : 9);
    if (layer) {
      layer.style.opacity = on ? "1" : "0";
      layer.style.visibility = on ? "visible" : "hidden";
    }
    flip?.style.setProperty("--drawn", on ? "0" : "1");
  }, []);

  const step = useCallback(
    function frame(now: number) {
      const s = sim.current;
      const L = live.current;
      const n = L.count;
      const g = L.geo;
      const { width, carousel } = L.size;
      const dt = s.last ? Math.min(0.1, (now - s.last) / 1000) : 1 / 60;
      s.last = now;
      // Sub-steps of at most ~6 ms keep the springs accurate when frames arrive slowly.
      const sub = Math.max(3, Math.ceil(dt / 0.006));
      const h = dt / sub;
      let busy = false;
      for (let k = 0; k < sub; k++) {
        for (let i = 0; i < n; i++) {
          const before = s.vx[i] ?? 0;
          if (i !== s.drag) {
            const restoring = now > s.free;
            const ax = restoring
              ? -130 * ((s.x[i] ?? 0) - (s.tx[i] ?? 0)) - 2 * Math.sqrt(130) * 0.86 * before
              : -3.2 * before;
            s.vx[i] = before + ax * h;
            s.x[i] = (s.x[i] ?? 0) + (s.vx[i] ?? 0) * h;
          }
        }
        if (!carousel && n > 0) {
          const [left, right] = stops(s, g.W, width, n);
          if (s.drag >= 0) {
            const d = s.drag;
            for (let j = d - 1; j >= 0; j--) {
              const limit = (s.x[j + 1] ?? 0) - minGap(s, g.W, j, j + 1);
              if ((s.x[j] ?? 0) > limit) {
                s.x[j] = limit;
                s.vx[j] = Math.min(s.vx[j] ?? 0, s.vx[j + 1] ?? 0);
              }
            }
            for (let j = d + 1; j < n; j++) {
              const limit = (s.x[j - 1] ?? 0) + minGap(s, g.W, j - 1, j);
              if ((s.x[j] ?? 0) < limit) {
                s.x[j] = limit;
                s.vx[j] = Math.max(s.vx[j] ?? 0, s.vx[j - 1] ?? 0);
              }
            }
          } else {
            for (let pass = 0; pass < 3; pass++) {
              for (let j = 0; j < n - 1; j++) {
                const a = s.x[j] ?? 0;
                const b = s.x[j + 1] ?? 0;
                const overlap = minGap(s, g.W, j, j + 1) - (b - a);
                if (overlap <= 0) continue;
                s.x[j] = a - overlap / 2;
                s.x[j + 1] = b + overlap / 2;
                const va = s.vx[j] ?? 0;
                const vb = s.vx[j + 1] ?? 0;
                if (va > vb) {
                  const shared = (va + vb) / 2;
                  s.vx[j] = shared;
                  s.vx[j + 1] = shared;
                }
              }
            }
            if ((s.x[0] ?? 0) < left) {
              s.x[0] = left;
              s.vx[0] = Math.abs(s.vx[0] ?? 0) * 0.3;
            }
            for (let j = 1; j < n; j++) s.x[j] = Math.max(s.x[j] ?? 0, (s.x[j - 1] ?? 0) + minGap(s, g.W, j - 1, j));
            if ((s.x[n - 1] ?? 0) > right) {
              s.x[n - 1] = right;
              s.vx[n - 1] = -Math.abs(s.vx[n - 1] ?? 0) * 0.3;
            }
            for (let j = n - 2; j >= 0; j--)
              s.x[j] = Math.min(s.x[j] ?? 0, (s.x[j + 1] ?? 0) - minGap(s, g.W, j, j + 1));
          }
        }
        for (let i = 0; i < n; i++) {
          const dv = (s.vx[i] ?? 0) - (s.px[i] ?? 0);
          s.px[i] = s.vx[i] ?? 0;
          if (i !== s.pull) {
            const sw = s.sw[i] ?? 0;
            const vsw = clamp((s.vsw[i] ?? 0) + (g.couple[i] ?? 0.07) * clamp(dv, -900, 900), -90, 90);
            const next = vsw + (-(g.swingK[i] ?? SWING_K) * sw - SWING_DAMP * vsw) * h;
            s.vsw[i] = next;
            s.sw[i] = clamp(sw + next * h, -18, 18);
          }
          s.beta[i] = (s.beta[i] ?? 0) + ((s.sw[i] ?? 0) - (s.beta[i] ?? 0)) * Math.min(1, h / LAG);
          spring(s.ry, s.vry, s.tr[i] ?? 0, i, 170, 0.62, h);
          spring(s.rz, s.vrz, s.tz[i] ?? 0, i, 120, 0.8, h);
          spring(s.lift, s.vlift, s.tl[i] ?? 0, i, 200, 0.75, h);
          spring(s.pop, s.vpop, s.tp[i] ?? 0, i, 160, 0.55, h);
          if (i !== s.pull) {
            spring(s.st, s.vst, 0, i, REEL_K, REEL_ZETA, h);
            s.st[i] = Math.max(-g.cordRest * 0.85, s.st[i] ?? 0);
          }
        }
        // Neighbouring badges knock each other aside instead of passing through.
        for (let a = 0; a < n - 1; a++) {
          const b = a + 1;
          if ((s.x[b] ?? 0) <= (s.x[a] ?? 0)) continue;
          const [aTop, aBottom, aArmTop, aArmBottom] = cardEdge(s, g, a, 1);
          const [bTop, bBottom, bArmTop, bArmBottom] = cardEdge(s, g, b, -1);
          const topExcess = aTop - bTop + 2;
          const bottomExcess = aBottom - bBottom + 2;
          const excess = Math.max(topExcess, bottomExcess);
          if (excess <= 0) continue;
          const arm = Math.max(40, topExcess > bottomExcess ? (aArmTop + bArmTop) / 2 : (aArmBottom + bArmBottom) / 2);
          const push = (Math.asin(clamp(excess / arm, 0, 1)) * 180) / Math.PI;
          const share = a === s.pull ? 0 : b === s.pull ? 1 : 0.5;
          s.sw[a] = clamp((s.sw[a] ?? 0) + push * share, -18, 18);
          s.beta[a] = (s.beta[a] ?? 0) + push * share;
          s.sw[b] = clamp((s.sw[b] ?? 0) - push * (1 - share), -18, 18);
          s.beta[b] = (s.beta[b] ?? 0) - push * (1 - share);
          const va = s.vsw[a] ?? 0;
          const vb = s.vsw[b] ?? 0;
          if (vb - va > 0) {
            const mean = (va + vb) / 2;
            if (a !== s.pull) s.vsw[a] = mean + (vb - va) * 0.15;
            if (b !== s.pull) s.vsw[b] = mean - (vb - va) * 0.15;
          }
        }
      }
      for (let i = 0; i < n; i++) {
        paint(i);
        if (
          Math.abs(s.vx[i] ?? 0) > 0.4 ||
          (now > s.free && Math.abs((s.x[i] ?? 0) - (s.tx[i] ?? 0)) > 0.25) ||
          Math.abs((s.ry[i] ?? 0) - (s.tr[i] ?? 0)) > 0.05 ||
          Math.abs(s.vry[i] ?? 0) > 0.05 ||
          Math.abs((s.rz[i] ?? 0) - (s.tz[i] ?? 0)) > 0.02 ||
          Math.abs(s.vrz[i] ?? 0) > 0.05 ||
          Math.abs((s.lift[i] ?? 0) - (s.tl[i] ?? 0)) > 0.002 ||
          Math.abs(s.vlift[i] ?? 0) > 0.01 ||
          Math.abs((s.pop[i] ?? 0) - (s.tp[i] ?? 0)) > 0.002 ||
          Math.abs(s.vpop[i] ?? 0) > 0.01 ||
          Math.abs(s.sw[i] ?? 0) > 0.02 ||
          Math.abs(s.vsw[i] ?? 0) > 0.05 ||
          Math.abs((s.beta[i] ?? 0) - (s.sw[i] ?? 0)) > 0.01 ||
          Math.abs(s.st[i] ?? 0) > 0.05 ||
          Math.abs(s.vst[i] ?? 0) > 0.1
        )
          busy = true;
      }
      if (s.drag >= 0 || s.pull >= 0 || now < s.free) busy = true;
      if (busy) s.raf = requestAnimationFrame(frame);
      else {
        s.raf = 0;
        s.last = 0;
        for (let i = 0; i < n; i++) {
          if (now > s.free) {
            s.x[i] = s.tx[i] ?? 0;
            s.vx[i] = 0;
            s.px[i] = 0;
          }
          s.sw[i] = 0;
          s.vsw[i] = 0;
          s.beta[i] = 0;
          s.st[i] = 0;
          s.vst[i] = 0;
          s.ry[i] = s.tr[i] ?? 0;
          s.vry[i] = 0;
          s.rz[i] = s.tz[i] ?? 0;
          s.vrz[i] = 0;
          s.lift[i] = s.tl[i] ?? 0;
          s.vlift[i] = 0;
          s.pop[i] = s.tp[i] ?? 0;
          s.vpop[i] = 0;
          paint(i);
        }
      }
    },
    [paint],
  );

  const snap = useCallback(() => {
    const s = sim.current;
    for (let i = 0; i < live.current.count; i++) {
      s.x[i] = s.tx[i] ?? 0;
      s.vx[i] = 0;
      s.px[i] = 0;
      s.sw[i] = 0;
      s.vsw[i] = 0;
      s.beta[i] = 0;
      if (i !== s.pull) {
        s.st[i] = 0;
        s.vst[i] = 0;
      }
      s.ry[i] = s.tr[i] ?? 0;
      s.vry[i] = 0;
      s.rz[i] = s.tz[i] ?? 0;
      s.vrz[i] = 0;
      s.lift[i] = s.tl[i] ?? 0;
      s.vlift[i] = 0;
      s.pop[i] = s.tp[i] ?? 0;
      s.vpop[i] = 0;
      paint(i);
    }
  }, [paint]);

  const kick = useCallback(() => {
    const s = sim.current;
    if (live.current.reduced) {
      cancelAnimationFrame(s.raf);
      s.raf = 0;
      snap();
      return;
    }
    if (!s.raf) {
      s.last = 0;
      s.raf = requestAnimationFrame(step);
    }
  }, [snap, step]);

  const impulse = useCallback(
    (i: number, amount: number) => {
      const s = sim.current;
      if (live.current.reduced || i < 0 || i >= live.current.count) return;
      s.vsw[i] = (s.vsw[i] ?? 0) + amount;
      kick();
    },
    [kick],
  );

  const tug = useCallback(
    (i: number, amount: number) => {
      const s = sim.current;
      if (live.current.reduced || i < 0 || i >= live.current.count) return;
      s.vst[i] = (s.vst[i] ?? 0) + amount;
      kick();
    },
    [kick],
  );

  useLayoutEffect(() => {
    if (!size.width) return;
    const s = sim.current;
    const L = live.current;
    const center = size.carousel ? (active ?? L.carouselIndex) : null;
    const { xs, total } = layoutTargets(size.width, size.W, size.carousel, center, count);
    L.cyclic = total > 0;
    const fresh = s.x.length !== count || s.carousel !== size.carousel;
    s.carousel = size.carousel;
    for (let i = 0; i < count; i++) {
      const tx = (xs[i] ?? 0) + (size.carousel ? pointer.current.swipe : 0);
      if (!fresh && total > 0) {
        const shift = Math.round((tx - (s.tx[i] ?? tx)) / total) * total;
        if (shift) s.x[i] = (s.x[i] ?? 0) + shift;
      }
      s.tx[i] = tx;
      const front = flipped === i || active === i;
      s.tr[i] = flipped === i ? 180 : active === i ? 0 : (REST_Y[i % REST_Y.length] ?? 0);
      s.tz[i] = front ? 0 : (REST_Z[i % REST_Z.length] ?? 0);
      s.tl[i] = front ? 1 : 0;
      s.tp[i] = flipped === i ? 1 : 0;
      if (fresh) {
        s.x[i] = tx;
        s.vx[i] = 0;
        s.px[i] = 0;
        s.sw[i] = 0;
        s.vsw[i] = 0;
        s.beta[i] = 0;
        s.st[i] = 0;
        s.vst[i] = 0;
        s.ry[i] = s.tr[i] ?? 0;
        s.vry[i] = 0;
        s.rz[i] = s.tz[i] ?? 0;
        s.vrz[i] = 0;
        s.lift[i] = s.tl[i] ?? 0;
        s.vlift[i] = 0;
        s.pop[i] = s.tp[i] ?? 0;
        s.vpop[i] = 0;
      }
    }
    for (const key of SIM_KEYS) s[key].length = count;
    if (fresh) for (let i = 0; i < count; i++) paint(i);
    kick();
  }, [size, active, flipped, count, paint, kick]);

  useEffect(() => {
    if (reduced) kick();
  }, [reduced, kick]);

  // A gentle welcome sway, once, when the rail first comes into view.
  const swayed = useRef(false);
  const ready = size.width > 0 && seen;
  useEffect(() => {
    if (!ready || reduced || swayed.current) return;
    const timers = Array.from({ length: count }, (_, i) =>
      window.setTimeout(() => impulse(i, (i % 2 ? -1 : 1) * (30 - (i % 4) * 3)), 60 + i * 70),
    );
    const done = window.setTimeout(
      () => {
        swayed.current = true;
      },
      80 + count * 70,
    );
    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      window.clearTimeout(done);
    };
  }, [ready, reduced, count, impulse]);

  useEffect(() => {
    const s = sim.current;
    return () => {
      cancelAnimationFrame(s.raf);
      s.raf = 0;
    };
  }, []);

  const previous = useRef({ active: null as number | null, flipped: null as number | null });
  useEffect(() => {
    const old = previous.current;
    const wrap = (i: number) => (live.current.cyclic ? ((i % count) + count) % count : i);
    if (old.active !== active) {
      if (active !== null) {
        impulse(wrap(active - 1), 16);
        impulse(wrap(active + 1), -16);
      }
      if (old.active !== null) {
        impulse(wrap(old.active - 1), -6);
        impulse(wrap(old.active + 1), 6);
      }
    }
    if (old.flipped !== flipped) {
      if (flipped !== null) {
        impulse(flipped, flipped % 2 ? 9 : -9);
        tug(flipped, 70);
      }
      if (old.flipped !== null) tug(old.flipped, 40);
    }
    previous.current = { active, flipped };
  }, [active, flipped, count, impulse, tug]);

  useEffect(() => {
    if (flipped === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      const stage = stageRef.current;
      if (stage && event.target instanceof Node && stage.contains(event.target)) return;
      setFlipped(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [flipped, setFlipped]);

  const toggle = useCallback(
    (index: number) => {
      const next = live.current.flipped === index ? null : index;
      if (next !== null) setActive(index);
      setFlipped(next);
    },
    [setActive, setFlipped],
  );

  const retarget = () => {
    const s = sim.current;
    const L = live.current;
    const { xs } = layoutTargets(
      L.size.width,
      L.size.W,
      L.size.carousel,
      L.size.carousel ? (L.active ?? L.carouselIndex) : null,
      L.count,
    );
    for (let i = 0; i < L.count; i++) s.tx[i] = (xs[i] ?? 0) + (L.size.carousel ? pointer.current.swipe : 0);
    if (L.reduced) snap();
    else kick();
  };

  const feasible = (d: number) => {
    const s = sim.current;
    const L = live.current;
    const W = L.geo.W;
    const n = L.count;
    let [lo, hi] = stops(s, W, L.size.width, n);
    for (let k = 0; k < d; k++) lo += minGap(s, W, k, k + 1);
    for (let k = n - 1; k > d; k--) hi -= minGap(s, W, k - 1, k);
    return [lo, Math.max(lo, hi)] as const;
  };

  const nearest = (clientX: number, clientY: number) => {
    const stage = stageRef.current;
    if (!stage) return null;
    const box = stage.getBoundingClientRect();
    const x = clientX - box.left;
    const y = clientY - box.top;
    const g = live.current.geo;
    const s = sim.current;
    if (y < g.railY - 12) return null;
    let best: number | null = null;
    let distance = Infinity;
    for (let i = 0; i < live.current.count; i++) {
      if (y > (g.cardTops[i] ?? 0) + g.H + Math.max(0, s.st[i] ?? 0) + 8) continue;
      const d = Math.abs(x - (s.x[i] ?? 0));
      if (d < g.W / 2 + 6 && d < distance) {
        best = i;
        distance = d;
      }
    }
    return best;
  };

  const onPointerMove = (event: ReactPointerEvent) => {
    const p = pointer.current;
    const s = sim.current;
    const L = live.current;
    const stage = stageRef.current;
    const now = performance.now();
    if (p.id === event.pointerId && stage) {
      const dx = event.clientX - p.x;
      const dy = event.clientY - p.y;
      if (!p.mode && Math.hypot(dx, dy) > 8) {
        if (Math.abs(dy) > Math.abs(dx)) p.mode = dy > 0 && p.index >= 0 ? "pull" : "none";
        else p.mode = L.size.carousel ? "swipe" : p.index >= 0 && !L.reduced ? "drag" : "none";
        if (p.mode !== "none" && stage.isConnected) stage.setPointerCapture(event.pointerId);
        if (p.mode === "pull") s.pull = p.index;
        if (p.mode === "drag") {
          s.drag = p.index;
          s.grab = event.clientX - stage.getBoundingClientRect().left - (s.x[p.index] ?? 0);
        }
      }
      const elapsed = Math.max(1, now - p.lastT);
      p.v = p.v * 0.6 + ((event.clientX - p.lastX) / elapsed) * 0.4;
      p.lastX = event.clientX;
      p.lastY = event.clientY;
      p.lastT = now;
      if (p.mode === "pull") {
        const i = p.index;
        s.st[i] = soft(Math.max(0, dy), L.geo.maxStretch);
        s.vst[i] = 0;
        const angle = clamp((-Math.atan2(dx, (L.geo.pendulum[i] ?? 200) + (s.st[i] ?? 0)) * 180) / Math.PI, -16, 16);
        s.vsw[i] = ((angle - (s.sw[i] ?? 0)) / elapsed) * 1000 * 0.5;
        s.sw[i] = angle;
        if (L.reduced) paint(i);
        else kick();
      } else if (p.mode === "drag" && s.drag >= 0) {
        const [lo, hi] = feasible(s.drag);
        s.x[s.drag] = clamp(event.clientX - stage.getBoundingClientRect().left - s.grab, lo, hi);
        s.vx[s.drag] = p.v * 1000;
        s.free = now + 900;
        kick();
      } else if (p.mode === "swipe") {
        p.swipe = dx;
        retarget();
      }
      return;
    }
    if (event.pointerType !== "mouse" || p.id >= 0) return;
    const hit = nearest(event.clientX, event.clientY);
    const hoverV = (event.clientX - p.hoverX) / Math.max(1, now - p.hoverT);
    p.hoverX = event.clientX;
    p.hoverT = now;
    if (L.size.carousel) {
      const center = L.active ?? L.carouselIndex;
      if (hit !== null && hit === center && L.active !== hit) setActive(hit);
      return;
    }
    if (hit !== null && hit !== p.hoverHit) impulse(hit, clamp(-hoverV * 22, -24, 24));
    p.hoverHit = hit ?? -1;
    if (hit !== null && hit !== L.active) setActive(hit);
  };

  const onPointerDown = (event: ReactPointerEvent) => {
    if (event.button !== 0) return;
    const hit = nearest(event.clientX, event.clientY);
    const now = performance.now();
    pendingOpen.current = -1;
    pointer.current = {
      ...pointer.current,
      id: event.pointerId,
      index: hit ?? -1,
      x: event.clientX,
      y: event.clientY,
      mode: "",
      kind: event.pointerType,
      lastX: event.clientX,
      lastY: event.clientY,
      lastT: now,
      v: 0,
      swipe: 0,
    };
  };

  const finishPointer = (event: ReactPointerEvent, cancelled: boolean) => {
    const p = pointer.current;
    if (p.id !== event.pointerId) return;
    const s = sim.current;
    const L = live.current;
    const stage = stageRef.current;
    if (stage?.hasPointerCapture(event.pointerId)) stage.releasePointerCapture(event.pointerId);
    pointer.current = { ...p, id: -1 };
    if (p.mode === "pull") {
      const i = s.pull;
      s.pull = -1;
      if (L.reduced) {
        s.st[i] = 0;
        s.vst[i] = 0;
        s.sw[i] = 0;
        s.vsw[i] = 0;
        s.beta[i] = 0;
        paint(i);
      } else kick();
      return;
    }
    if (p.mode === "drag") {
      s.drag = -1;
      s.free = performance.now() + 700;
      kick();
      return;
    }
    if (p.mode === "swipe") {
      const dx = event.clientX - p.x;
      const n = L.count;
      const current = L.active ?? L.carouselIndex;
      const by = Math.abs(dx) > 40 || Math.abs(p.v) > 0.45 ? (dx < 0 ? 1 : -1) : 0;
      pointer.current.swipe = 0;
      const next = L.cyclic ? (((current + by) % n) + n) % n : clamp(current + by, 0, n - 1);
      if (next === L.active) retarget();
      else setActive(next);
      return;
    }
    if (cancelled || p.mode || p.index < 0) return;
    if ((p.kind !== "mouse" || L.size.carousel) && L.active !== p.index) setActive(p.index);
    else pendingOpen.current = p.index;
  };

  const onKeyDown = (event: ReactKeyboardEvent) => {
    const L = live.current;
    if (event.key === "Escape") {
      if (L.flipped !== null) {
        event.preventDefault();
        const i = L.flipped;
        setFlipped(null);
        buttons.current[i]?.focus({ preventScroll: true });
      }
      return;
    }
    const target = event.target instanceof HTMLElement ? event.target : null;
    const badge = target?.dataset.badge;
    if (event.key === "ArrowDown") {
      if (badge === undefined) return;
      event.preventDefault();
      tug(Number(badge), 300);
      return;
    }
    if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const from = L.active ?? focusIndex;
    const next =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? L.count - 1
          : clamp(from + (event.key === "ArrowRight" ? 1 : -1), 0, L.count - 1);
    setFocusIndex(next);
    setActive(next);
    buttons.current[next]?.focus({ preventScroll: true });
  };

  const g = geo;
  const W = g.W;
  const base = W / EM;
  const current = active ?? flipped;
  const person = current === null ? null : (items[current] ?? null);
  const showingBack = current !== null && current === flipped;
  const centerIndex = size.carousel ? (active ?? carouselIndex) : null;

  return (
    <div className="relative isolate mt-48 w-full md:mt-64">
      {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- pointer physics for the badges; every action also has a keyboard path on the badge buttons */}
      <div
        ref={stageRef}
        role="group"
        aria-label={labels.group}
        className="relative w-full touch-pan-y select-none"
        style={{ height: g.height, overflowX: "clip" }}
        onPointerMove={onPointerMove}
        onPointerDown={onPointerDown}
        onPointerUp={(event) => finishPointer(event, false)}
        onPointerCancel={(event) => finishPointer(event, true)}
        onPointerLeave={(event) => {
          pointer.current.hoverHit = -1;
          if (
            event.pointerType === "mouse" &&
            pointer.current.id < 0 &&
            !size.carousel &&
            !document.activeElement?.matches("[data-badge]:focus-visible") &&
            live.current.flipped === null
          )
            setActive(null);
        }}
        onKeyDown={onKeyDown}
      >
        {/* The rail. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 z-0"
          style={{ top: g.railY - g.railR, height: g.railR * 2 }}
        >
          <div className="absolute inset-0 rounded-full border border-border bg-surface-100" />
          {!size.carousel &&
            [0, 1].map((side) => (
              <div
                key={side}
                className="absolute top-1/2 h-24 w-12 -translate-y-1/2 rounded-2 bg-ink-muted"
                style={{ [side ? "right" : "left"]: 6 }}
              />
            ))}
        </div>

        {items.map((item, i) => {
          const isActive = active === i;
          const isFlipped = flipped === i;
          const strap = g.straps[i] ?? 0;
          const reelTop = g.reelTops[i] ?? 0;
          const clipTop = g.clipTops[i] ?? 0;
          const cardOffset = (g.cardTops[i] ?? 0) - clipTop;
          return (
            <div
              key={item.id}
              ref={(node) => {
                slots.current[i] = node;
              }}
              className={`pointer-events-none absolute top-0 left-0 ${TONE[item.tone ?? "accent"].text}`}
              style={{
                width: W,
                height: g.height,
                zIndex: isFlipped ? 40 : isActive ? 30 : 10 + i,
                transform: "translate3d(-9999px,0,0)", // placed by paint() as soon as the rail is measured
              }}
            >
              {/* Ring on the rail. */}
              <span
                aria-hidden="true"
                className="absolute block rounded-full border-ink-muted"
                style={{
                  left: W / 2 - 4.5 * g.u,
                  top: g.railY - g.ring,
                  width: 9 * g.u,
                  height: g.ring * 2,
                  borderWidth: Math.max(1.6, 2.2 * g.u),
                  borderStyle: "solid",
                }}
              />
              <span
                ref={(node) => {
                  swings.current[i] = node;
                }}
                className="absolute inset-0 block"
                style={{ transformOrigin: `${W / 2}px ${g.pivotY}px` }}
              >
                <span aria-hidden="true" className="absolute inset-0 block">
                  {/* Strap: flat webbing in the badge's colour, with stitching. */}
                  <span
                    className="absolute block bg-current"
                    style={{ left: W / 2 - g.strapW / 2, top: g.pivotY - 2, width: g.strapW, height: strap + 2 }}
                  >
                    <span
                      className={`absolute inset-y-0 right-[1.5px] left-[1.5px] block border-x border-dashed opacity-50 ${TONE[item.tone ?? "accent"].stitch}`}
                    />
                  </span>
                  {/* Crimp, reel and cord. */}
                  <span
                    className="absolute block rounded-2 bg-ink-muted"
                    style={{
                      left: W / 2 - g.strapW / 2 - 1.5,
                      top: g.pivotY + strap - g.crimp * 0.4,
                      width: g.strapW + 3,
                      height: g.crimp,
                    }}
                  />
                  <span
                    className="absolute block rounded-full bg-ink"
                    style={{ left: W / 2 - g.reel / 2, top: reelTop, width: g.reel, height: g.reel }}
                  >
                    <span className="absolute top-1/2 left-1/2 block size-[32%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink-muted" />
                  </span>
                  <span
                    ref={(node) => {
                      cords.current[i] = node;
                    }}
                    className="absolute block w-[1.5px] bg-ink-muted"
                    style={{
                      left: W / 2 - 0.75,
                      top: reelTop + g.reel * 0.82,
                      height: g.cordRest,
                      transformOrigin: "50% 0",
                    }}
                  />
                </span>
                <span
                  ref={(node) => {
                    hangs.current[i] = node;
                  }}
                  className="absolute left-0 block"
                  style={{ top: clipTop, width: W, height: cardOffset + g.H, transformOrigin: `${W / 2}px 0px` }}
                >
                  <button
                    ref={(node) => {
                      buttons.current[i] = node;
                    }}
                    type="button"
                    data-badge={i}
                    tabIndex={i === (active ?? focusIndex) ? 0 : -1}
                    // Named by the face that is showing (front: name, role, campus; back: name, role, programme).
                    aria-describedby={`${uid}-caption`}
                    aria-pressed={isFlipped}
                    className="pointer-events-auto absolute left-0 cursor-pointer rounded-[0.85em] p-0 text-left outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus-ring"
                    style={{ top: cardOffset, width: W, height: g.H, fontSize: base }}
                    onFocus={() => {
                      setFocusIndex(i);
                      if (pointer.current.id < 0) setActive(i);
                    }}
                    onClick={(event) => {
                      const pending = pendingOpen.current;
                      pendingOpen.current = -1;
                      if (event.detail === 0 || pending === i) toggle(i);
                    }}
                  >
                    <span
                      ref={(node) => {
                        flips.current[i] = node;
                      }}
                      className="absolute inset-0 block [transform-style:preserve-3d]"
                      style={{
                        transform: `perspective(${PERSPECTIVE}px) rotateY(${REST_Y[i % REST_Y.length] ?? 0}deg)`,
                      }}
                    >
                      <BadgeFaces item={item} flipped={isFlipped} />
                    </span>
                  </button>
                  {/* Clip. */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute block"
                    style={{ left: W / 2 - g.clipW / 2, top: 0, width: g.clipW, height: g.clipH + 10 * g.u }}
                  >
                    <span
                      className="absolute left-1/2 block -translate-x-1/2 rounded-b-2 border-x border-b border-border bg-surface-200"
                      style={{
                        top: g.clipH * 0.7,
                        width: g.clipW * 0.42,
                        height: cardOffset - g.clipH * 0.7 + 1.02 * base,
                      }}
                    />
                    <span
                      className="absolute inset-x-0 top-0 block bg-ink-muted"
                      style={{ height: g.clipH, clipPath: "polygon(24% 0, 76% 0, 100% 72%, 94% 100%, 6% 100%, 0 72%)" }}
                    />
                    <span
                      className="absolute left-1/2 block -translate-x-1/2 rounded-full bg-surface-200"
                      style={{ top: g.clipH * 0.14, width: g.clipH * 0.34, height: g.clipH * 0.34 }}
                    />
                  </span>
                  {isFlipped && item.linkedin && (
                    <div
                      ref={(node) => {
                        linkLayers.current[i] = node;
                      }}
                      className="pointer-events-none absolute left-0 transition-opacity duration-150 motion-reduce:transition-none"
                      style={{
                        top: cardOffset,
                        width: W,
                        height: g.H,
                        fontSize: base,
                        opacity: 0,
                        visibility: "hidden",
                      }}
                    >
                      <div className="absolute bottom-[0.8em] left-[0.6em]">
                        <a
                          href={item.linkedin}
                          target="_blank"
                          rel="noopener noreferrer"
                          onPointerDown={(event) => event.stopPropagation()}
                          className={`${LINK_ROW} pointer-events-auto min-h-24 ${TONE[item.tone ?? "accent"].text} underline-offset-2 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-focus-ring`}
                        >
                          <LinkedInIcon />
                          LinkedIn
                          <span className="sr-only"> profile of {item.name} (opens in a new tab)</span>
                        </a>
                      </div>
                    </div>
                  )}
                </span>
              </span>
            </div>
          );
        })}
      </div>

      {size.carousel && count > 1 && (
        <div className="relative z-10 mt-8 flex justify-center" role="group" aria-label={labels.show}>
          {items.map((item, i) => (
            <button
              key={item.id}
              type="button"
              aria-label={`${labels.show} ${item.name}`}
              aria-current={centerIndex === i}
              onClick={() => setActive(i)}
              className="group flex h-24 min-w-24 cursor-pointer items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
            >
              <span
                className={`block h-8 rounded-full transition-[width,background-color] duration-150 ease-out motion-reduce:transition-none ${
                  centerIndex === i ? "w-24 bg-accent" : "w-8 bg-border group-hover:bg-ink-muted"
                }`}
              />
            </button>
          ))}
        </div>
      )}

      {/* For screen readers only (the instruction itself is shown above the rail, docs/REDESIGN_PLAN.md §5): who the
          badge in focus belongs to and how to flip it. */}
      <div id={`${uid}-caption`} aria-live="polite" className="sr-only">
        {person ? (
          <>
            <p>
              {person.name}, {person.role}
            </p>
            <p>{showingBack ? labels.back : labels.flip}</p>
          </>
        ) : (
          <p>{labels.caption}</p>
        )}
      </div>
    </div>
  );
}
