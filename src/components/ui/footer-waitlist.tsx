import {
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { SECTION_IDS } from "../../content/site";
import { WAITLIST } from "../../content/waitlist";
import { failureMessage, submitForm } from "../../lib/submit";
import { TURNSTILE_FAILED, TURNSTILE_ON, TURNSTILE_PENDING, useTurnstile } from "../../lib/turnstile";
import { validateEmail } from "../../lib/validation";
import { StatusBadge } from "../StatusBadge";
import { ErrorText, Honeypot } from "../form";
import "../../styles/footer-light.css";

// The waitlist at the top of the footer (docs/REDESIGN_PLAN.md §5, "Footer"), adapted from the brief's
// "ember footer CTA" (21st.dev). The brief's fire became teal light, at Muizz's request (2026-12-14): the purple
// band and the orange button are out of the system, and fire next to dementia care reads as alarm.
//
//  - LightButton: the submit button fills with light from the bottom like a gauge when the form comes into view;
//    the light leans toward the cursor on hover and flares on press.
//  - LightBand: soft pixel light rising from the footer's bottom edge through its lower half, thinning out until
//    it's gone (no top edge, so the footer reads as one piece), drifting with the cursor.
//  - After joining, the typed email scrambles into "You're on the list." and its full stop is a tiny flicker.
//  - A badly typed email shakes the box once (approved exception; the reason is always given in words too).
//
// Every colour is read from the design tokens at run time (the footer is a dark scene, so the dark values),
// never written here. Under reduced motion nothing moves: the button is a plain teal button, the band is one
// still frame, the confirmation appears whole, nothing shakes. Without JavaScript the form shows, its button
// stays off (an email must never land in the URL) and a note points to the Linktree.

type RGB = [number, number, number];
type Stops = [RGB, RGB, RGB, RGB];

/** A colour token as RGB, read from the element's own theme (`#rrggbb` or `#rgb`). */
function tokenRgb(el: Element, name: string): RGB {
  const raw = getComputedStyle(el).getPropertyValue(name).trim().replace("#", "");
  const hex = raw.length === 3 ? [...raw].map((c) => c + c).join("") : raw.slice(0, 6);
  const n = Number.parseInt(hex, 16);
  return Number.isNaN(n) ? [0, 0, 0] : [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
const mix = (a: RGB, b: RGB, t: number): RGB => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

/** Heat-to-colour table: four stops, dark to bright, alpha rising with heat (`alpha` is the peak, 0-255). */
function buildPalette(stops: Stops, alpha: number, steps: number) {
  const [s0, s1, s2, s3] = stops;
  const p = new Uint8Array(steps * 4);
  for (let s = 0; s < steps; s++) {
    const t = s / (steps - 1);
    const rgb =
      t < 0.4 ? mix(s0, s1, t / 0.4) : t < 0.75 ? mix(s1, s2, (t - 0.4) / 0.35) : mix(s2, s3, (t - 0.75) / 0.25);
    p[s * 4] = rgb[0];
    p[s * 4 + 1] = rgb[1];
    p[s * 4 + 2] = rgb[2];
    p[s * 4 + 3] = Math.round(t ** 1.2 * alpha);
  }
  return p;
}

/** Surface, then the teal, then a pale mint: the light used by the band and the full stop. */
function lightStops(el: Element): Stops {
  const base = tokenRgb(el, "--surface-200");
  const accent = tokenRgb(el, "--accent");
  return [base, mix(base, accent, 0.55), accent, mix(accent, tokenRgb(el, "--ink"), 0.65)];
}

const noSubscribe = () => () => {};
const isClient = () => true;
const isServer = () => false;
const MOTION = "(prefers-reduced-motion: reduce)";
const subscribeMotion = (cb: () => void) => {
  const m = window.matchMedia(MOTION);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};
/** Reduced motion, live. The prerender (and first hydration pass) assume it is on, so nothing moves before JS. */
function useReducedMotion() {
  return useSyncExternalStore(
    subscribeMotion,
    () => window.matchMedia(MOTION).matches,
    () => true,
  );
}

/** Runs `step` on animation frames while `el` is on screen; returns a stop function. */
function whileVisible(el: Element, step: (t: number) => void) {
  let raf = 0;
  let visible = false;
  const loop = (t: number) => {
    if (!visible) return;
    step(t);
    raf = requestAnimationFrame(loop);
  };
  const io = new IntersectionObserver(([entry]) => {
    const next = entry?.isIntersecting ?? false;
    if (next && !visible) raf = requestAnimationFrame(loop);
    if (!next) cancelAnimationFrame(raf);
    visible = next;
  });
  io.observe(el);
  return () => {
    visible = false;
    cancelAnimationFrame(raf);
    io.disconnect();
  };
}

// ---------------------------------------------------------------------------------------------------------------
// The button's light: a doom-fire grid on 3px cells. When `lit`, the light rises from the bottom like a liquid
// gauge with a churning surface, then idles as a faint shimmer; hovering raises it toward the cursor, pressing
// flares it. `onFull` reports when the light covers the label, so the label can switch to dark-on-teal.

const STEPS = 38;
const CELL = 3;

type Flags = { lit: boolean; hover: boolean; pressed: boolean };

function ButtonLight({ flags, onFull }: { flags: RefObject<Flags>; onFull: (full: boolean) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const cols = Math.max(8, Math.ceil((canvas.offsetWidth || 80) / CELL));
    const rows = Math.max(8, Math.ceil((canvas.offsetHeight || 40) / CELL));
    canvas.width = cols;
    canvas.height = rows;

    const base = tokenRgb(canvas, "--surface-100");
    const body = tokenRgb(canvas, "--accent");
    const ink = tokenRgb(canvas, "--ink");
    const palette = buildPalette([mix(body, base, 0.45), body, mix(body, ink, 0.4), mix(body, ink, 0.8)], 180, STEPS);
    const heat = new Uint8Array(cols * rows);
    const waterline = new Float32Array(cols);
    const img = ctx.createImageData(cols, rows);

    let pointerX = cols / 2;
    const parent = canvas.parentElement;
    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width > 0) pointerX = ((e.clientX - rect.left) / rect.width) * cols;
    };
    parent?.addEventListener("pointermove", onMove);

    let level = 0;
    let full = false;
    let maxHeat = 0;
    let lastT = 0;
    let acc = 0;
    let burst = 0;
    let wasPressed = false;
    const TICK = 1000 / 30;

    const step = (t: number) => {
      const { lit, hover, pressed } = flags.current;
      lastT ||= t;
      const dt = Math.min(64, t - lastT);
      lastT = t;

      // The level eases toward lit (fills in about a second) or out (drains a little slower).
      if (lit) level += (1 - level) * (1 - Math.exp(-dt / 240));
      else if (level > 0) {
        level += (0 - level) * (1 - Math.exp(-dt / 320));
        if (level < 0.02) level = 0;
      }
      if (!full && level > 0.55) onFull((full = true));
      else if (full && level < 0.45) onFull((full = false));

      acc += dt;
      if (acc >= TICK) {
        acc %= TICK;
        // Churning surface: a random walk per column, smoothed 1-2-1.
        for (let x = 0; x < cols; x++)
          waterline[x] = Math.max(-4, Math.min(4, (waterline[x] ?? 0) + (Math.random() - 0.5) * 1.6));
        for (let x = 1; x < cols - 1; x++)
          waterline[x] = ((waterline[x - 1] ?? 0) + (waterline[x] ?? 0) * 2 + (waterline[x + 1] ?? 0)) / 4;

        // Heat rises one row per tick and cools; it cools faster while the light is going out.
        const cool = lit ? 0 : 1;
        for (let y = 0; y < rows - 1; y++) {
          for (let x = 0; x < cols; x++) {
            const src = (y + 1) * cols + x;
            const dst = y * cols + Math.min(cols - 1, Math.max(0, x + ((Math.random() * 3) | 0) - 1));
            const v = (heat[src] ?? 0) - (1 + cool + ((Math.random() * 2.4) | 0));
            heat[dst] = v > 0 ? v : 0;
          }
        }

        const churn = level * (1 - level) * 4;
        const fill = level * (rows + 6);
        if (pressed && !wasPressed) burst = 1;
        wasPressed = pressed;
        burst = pressed ? Math.max(burst * 0.86, 0.45) : burst * 0.8;

        if (lit) {
          for (let x = 0; x < cols; x++) {
            const h = fill + (waterline[x] ?? 0) * (0.4 + churn);
            const surface = rows - 1 - Math.floor(h);
            // The rising surface line is the brightest part.
            if (level > 0.02 && surface >= 0 && surface < rows) {
              heat[surface * cols + x] = STEPS - 1;
              if (surface + 1 < rows) heat[(surface + 1) * cols + x] = STEPS - 1;
            }
            if (level > 0.97) {
              if (burst > 0.05) {
                heat[(rows - 1) * cols + x] = STEPS - 1;
                heat[(rows - 2) * cols + x] = STEPS - 1;
                if (Math.random() < burst) heat[(rows - 3) * cols + x] = STEPS - 1;
                if (Math.random() < burst * 0.3) heat[((Math.random() * rows) | 0) * cols + x] = STEPS - 1;
              } else if (hover) {
                heat[(rows - 1) * cols + x] = STEPS - 1;
                if (Math.random() < 0.7) heat[(rows - 2) * cols + x] = STEPS - 2;
                const d = x - pointerX;
                const near = Math.exp(-(d * d) / 18);
                if (near > 0.35) heat[(rows - 3) * cols + x] = STEPS - 1;
                if (near > 0.7) heat[(rows - 4) * cols + x] = STEPS - 3;
              } else if (Math.random() < 0.55) {
                heat[(rows - 1) * cols + x] = Math.random() < 0.5 ? STEPS - 11 : STEPS - 17;
              }
            }
          }
        }
      }

      if (level === 0 && maxHeat === 0) {
        ctx.clearRect(0, 0, cols, rows);
        return;
      }

      // Below the surface: the teal body with the light blended in. Above it: the light over the dark base.
      maxHeat = 0;
      const d = img.data;
      const churn = level * (1 - level) * 4;
      const fill = level * (rows + 6);
      for (let x = 0; x < cols; x++) {
        const h = fill + (waterline[x] ?? 0) * (0.4 + churn);
        for (let y = 0; y < rows; y++) {
          const idx = y * cols + x;
          const o = idx * 4;
          const v = heat[idx] ?? 0;
          if (v > maxHeat) maxHeat = v;
          const pi = v * 4;
          const a = palette[pi + 3] ?? 0;
          const under = rows - y <= h ? body : base;
          d[o] = under[0] + (((palette[pi] ?? 0) - under[0]) * a) / 255;
          d[o + 1] = under[1] + (((palette[pi + 1] ?? 0) - under[1]) * a) / 255;
          d[o + 2] = under[2] + (((palette[pi + 2] ?? 0) - under[2]) * a) / 255;
          d[o + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
    };

    const stop = whileVisible(canvas, step);
    return () => {
      stop();
      parent?.removeEventListener("pointermove", onMove);
    };
  }, [flags, onFull]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full [image-rendering:pixelated]"
    />
  );
}

function LightButton({
  lit,
  busy,
  disabled,
  reduced,
  overlay,
  children,
}: {
  lit: boolean;
  busy: boolean;
  disabled: boolean;
  reduced: boolean;
  overlay: ReactNode;
  children: ReactNode;
}) {
  const flags = useRef<Flags>({ lit, hover: false, pressed: false });
  const [full, setFull] = useState(false);
  useEffect(() => {
    flags.current.lit = lit;
  }, [lit]);
  // Under reduced motion there is no light to wait for: the button is simply teal once it is on.
  const on = reduced ? lit : full;
  const set = (k: "hover" | "pressed", v: boolean) => {
    flags.current[k] = v;
  };

  return (
    <button
      type="submit"
      disabled={disabled}
      onPointerEnter={() => set("hover", true)}
      onPointerLeave={() => {
        set("hover", false);
        set("pressed", false);
      }}
      onPointerDown={() => set("pressed", true)}
      onPointerUp={() => set("pressed", false)}
      style={busy ? { width: 40, paddingInline: 0 } : undefined}
      className={`button relative inline-flex h-40 shrink-0 items-center justify-center overflow-hidden rounded-4 border px-16 whitespace-nowrap transition-[color,background-color,border-color,width,padding,scale] duration-300 ease-out [interpolate-size:allow-keywords] active:scale-[0.985] disabled:cursor-default ${
        on ? "border-accent bg-accent text-on-accent" : "border-border bg-surface-100 text-ink-muted"
      }`}
    >
      {!reduced && <ButtonLight flags={flags} onFull={setFull} />}
      <span className="relative">{children}</span>
      {overlay}
    </button>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// The band: the same grid on 10px cells across the footer, with a slow rolling crest, the cursor's movement
// pushing it sideways, and plus-lighter blending so it adds light to the dark surface. It covers `share` of the
// footer's height; the light cools slowly enough to reach most of that, and its top third also fades row by
// row, so it always ends in nothing rather than at the canvas edge (the first version had a visible top edge).

function LightBand({
  share = 0.6,
  cell = 10,
  alpha = 90,
  speed = 30,
  reduced,
}: {
  /** Part of the footer's height the light may rise through, 0-1. */
  share?: number;
  cell?: number;
  /** Peak pixel alpha, 0-255; low values with plus-lighter read as a soft glow. */
  alpha?: number;
  speed?: number;
  reduced: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const parent = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !parent || !ctx) return;

    const palette = buildPalette(lightStops(canvas), alpha, STEPS);
    let cols = 8;
    let rows = 8;
    let m = new Uint8Array(0);
    let img = ctx.createImageData(1, 1);
    let wind = new Float32Array(0);
    let fade = new Float32Array(0);
    const pointer = { x: 0, y: 0, lastX: 0, vel: 0, active: false };

    const tick = (tms: number) => {
      const t = tms / 1000;
      // The bottom row is the source: a rolling crest made of slow sines, with a little jitter.
      const crest = STEPS * 0.55;
      for (let x = 0; x < cols; x++) {
        const n = 0.5 + 0.5 * (Math.sin(x * 0.035 + t * 0.45) * 0.6 + Math.sin(x * 0.011 - t * 0.2) * 0.4);
        const ripple = Math.sin(x * 0.21 + t * 1.7) + Math.sin(x * 0.047 - t * 0.9);
        const jitter = (Math.random() * 6) | 0;
        m[(rows - 1) * cols + x] = Math.max(0, Math.round(STEPS - 3 - crest * (1 - n) + ripple * 1.5 - jitter));
      }

      // Wind: the pointer's sideways speed, felt near where it is.
      pointer.vel = pointer.vel * 0.8 + (pointer.x - pointer.lastX) * 0.2;
      pointer.lastX = pointer.x;
      wind.fill(0);
      if (pointer.active && Math.abs(pointer.vel) > 0.5) {
        const rect = canvas.getBoundingClientRect();
        if (
          rect.width > 0 &&
          pointer.y >= rect.top - 120 &&
          pointer.y <= rect.bottom + 40 &&
          pointer.x >= rect.left - 100 &&
          pointer.x <= rect.right + 100
        ) {
          const px = ((pointer.x - rect.left) / rect.width) * cols;
          const amp = Math.max(-1, Math.min(1, pointer.vel / 28));
          for (let x = 0; x < cols; x++) {
            const d = (x - px) / 20;
            wind[x] = amp * Math.exp(-d * d);
          }
        }
      }

      for (let y = 1; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const idx = y * cols + x;
          const v = m[idx] ?? 0;
          const r4 = (Math.random() * 3.99) | 0;
          let drift = r4 > 1 ? r4 - 2 : 0;
          const w = wind[x] ?? 0;
          if (w !== 0 && Math.random() < Math.abs(w)) drift += w > 0 ? 1 : -1;
          // Cools by 0.8 a row on average (the brief's 1.5 stopped about 230px up).
          const decay = r4 & 1 || Math.random() < 0.6 ? 1 : 0;
          m[Math.max(0, Math.min(cols * rows - 1, idx - cols + drift))] = v > decay ? v - decay : 0;
        }
      }
    };

    const paint = () => {
      const d = img.data;
      for (let i = 0, o = 0; i < cols * rows; i++, o += 4) {
        const pi = (m[i] ?? 0) * 4;
        d[o] = palette[pi] ?? 0;
        d[o + 1] = palette[pi + 1] ?? 0;
        d[o + 2] = palette[pi + 2] ?? 0;
        d[o + 3] = (palette[pi + 3] ?? 0) * (fade[(i / cols) | 0] ?? 1);
      }
      ctx.putImageData(img, 0, 0);
    };

    // Reduced motion: let the light settle for a few seconds' worth of ticks, then paint that one frame.
    const still = () => {
      for (let i = 0; i < rows * 3; i++) tick(i * 33);
      paint();
    };

    const size = () => {
      cols = Math.max(8, Math.ceil(parent.clientWidth / cell));
      rows = Math.max(8, Math.ceil((parent.clientHeight * share) / cell));
      canvas.width = cols;
      canvas.height = rows;
      canvas.style.height = `${rows * cell}px`;
      // 0 at the top row, easing up to 1 a third of the way down (smoothstep).
      fade = Float32Array.from({ length: rows }, (_, y) => {
        const t = Math.min(1, y / (rows / 3));
        return t * t * (3 - 2 * t);
      });
      m = new Uint8Array(cols * rows);
      img = ctx.createImageData(cols, rows);
      wind = new Float32Array(cols);
      if (reduced) still();
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(parent);
    if (reduced) return () => ro.disconnect();

    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = e.pointerType !== "touch";
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    let last = 0;
    const stop = whileVisible(canvas, (tms) => {
      if (tms - last < 1000 / speed) return;
      last = tms;
      tick(tms);
      paint();
    });
    return () => {
      stop();
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
  }, [share, cell, alpha, speed, reduced]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-0 w-full mix-blend-plus-lighter [image-rendering:pixelated]"
    />
  );
}

// ---------------------------------------------------------------------------------------------------------------
// The confirmation: the typed email scrambles, glyph by glyph, into the done line; each glyph settles in teal and
// the final full stop is a 6x6 flicker of light with a few rising sparks.

function LightStop() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    canvas.width = 6;
    canvas.height = 13;
    const accent = tokenRgb(canvas, "--accent");
    const ink = tokenRgb(canvas, "--ink");
    // Brighter than the band's range: its cool end would match the box behind it and vanish.
    const box = tokenRgb(canvas, "--surface-200");
    const palette = buildPalette([mix(box, accent, 0.6), accent, mix(accent, ink, 0.5), ink], 255, 24);
    const heat = new Uint8Array(36);
    const sparks: { x: number; y: number; vy: number; vx: number; life: number }[] = [];
    const img = ctx.createImageData(6, 13);
    let lastT = 0;
    let acc = 0;

    return whileVisible(canvas, (t) => {
      lastT ||= t;
      acc += t - lastT;
      lastT = t;
      if (acc < 1000 / 30) return;
      acc %= 1000 / 30;

      for (let y = 0; y < 5; y++) {
        for (let x = 0; x < 6; x++) {
          const dst = y * 6 + Math.min(5, Math.max(0, x + ((Math.random() * 3) | 0) - 1));
          const v = (heat[(y + 1) * 6 + x] ?? 0) - Number(Math.random() < 0.55);
          heat[dst] = v > 0 ? v : 0;
        }
      }
      for (let x = 0; x < 6; x++) {
        const edge = x === 0 || x === 5;
        heat[30 + x] = edge ? (Math.random() < 0.35 ? 23 : 0) : Math.random() < 0.9 ? 23 : 18;
      }
      if (sparks.length < 8 && Math.random() < 0.45)
        sparks.push({
          x: 1.5 + Math.random() * 3,
          y: 7 + Math.random() * 1.5,
          vy: 0.45 + Math.random() * 0.5,
          vx: (Math.random() - 0.5) * 0.25,
          life: 1,
        });
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        if (!s) continue;
        s.y -= s.vy;
        s.x += s.vx;
        s.life -= 0.08;
        if (s.life <= 0 || s.y < 0) sparks.splice(i, 1);
      }

      const d = img.data;
      d.fill(0);
      for (let y = 0; y < 6; y++) {
        for (let x = 0; x < 6; x++) {
          const pi = (heat[y * 6 + x] ?? 0) * 4;
          const o = ((y + 7) * 6 + x) * 4;
          d[o] = palette[pi] ?? 0;
          d[o + 1] = palette[pi + 1] ?? 0;
          d[o + 2] = palette[pi + 2] ?? 0;
          d[o + 3] = palette[pi + 3] ?? 0;
        }
      }
      for (const s of sparks) {
        const x = Math.round(s.x);
        const y = Math.round(s.y);
        if (x < 0 || x >= 6 || y < 0 || y >= 13) continue;
        const o = (y * 6 + x) * 4;
        const c = mix(ink, accent, 1 - s.life);
        d[o] = c[0];
        d[o + 1] = c[1];
        d[o + 2] = c[2];
        d[o + 3] = Math.round(s.life * 255);
      }
      ctx.putImageData(img, 0, 0);
    });
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute [image-rendering:pixelated]"
      style={{ left: 4, bottom: 6, width: 6, height: 13 }}
    />
  );
}

const GLYPHS = "abcdefghijklmnopqrstuvwxyz0123456789";
const NBSP = " ";
type Cell = { ch: string; state: "seed" | "scrambling" | "locked" };

/** Mounted only once the email is in; the seed (the typed email) turns into `to`. */
function ScrambleText({ seed, to }: { seed: string; to: string }) {
  const [cells, setCells] = useState<Cell[]>(() =>
    Array.from(to, (_, i) => ({ ch: seed[i] ?? NBSP, state: "seed" as const })),
  );

  useEffect(() => {
    const chars = Array.from(to, (target, i) => {
      const start = i * 16 + Math.random() * 40;
      return { target, start, end: start + 260 + Math.random() * 140, glyph: "", lastSwap: 0 };
    });
    let raf = 0;
    let t0 = 0;
    const tick = (t: number) => {
      t0 ||= t;
      const elapsed = t - t0;
      let done = 0;
      setCells(
        chars.map((c, i): Cell => {
          if (c.target === " " || elapsed >= c.end) {
            done++;
            return { ch: c.target === " " ? NBSP : c.target, state: "locked" };
          }
          if (elapsed >= c.start) {
            if (t - c.lastSwap > 45) {
              c.glyph = GLYPHS[(Math.random() * GLYPHS.length) | 0] ?? "a";
              c.lastSwap = t;
            }
            return { ch: c.glyph, state: "scrambling" };
          }
          return { ch: seed[i] ?? NBSP, state: "seed" };
        }),
      );
      if (done < chars.length) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [seed, to]);

  return (
    <span className="whitespace-nowrap">
      {cells.map((cell, i) => (
        <span key={i} className="relative inline-grid">
          {/* The final glyph's width holds each cell steady while the scramble runs. */}
          <span className="invisible [grid-area:1/1]">{to[i] === " " ? NBSP : to[i]}</span>
          <span
            className={`transition-colors duration-200 ease-out [grid-area:1/1] ${
              cell.state === "locked" ? "text-accent" : cell.state === "scrambling" ? "text-ink" : "text-ink-muted"
            }`}
          >
            {cell.state === "locked" && i === to.length - 1 && to[i] === "." ? <LightStop /> : cell.ch}
          </span>
        </span>
      ))}
    </span>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// The form: one box holding the email field and the button, the privacy line under it.

const SPINNER = [
  ["M12 19V22", 0.5],
  ["M19.01 19L19 19", 0.63],
  ["M5.01 19L5 19", 0.38],
  ["M17.01 17L17 17", 0.63],
  ["M7.01 17L7 17", 0.38],
  ["M22.005 11.995L19.005 11.995", 0.75],
  ["M5.005 11.995L2.005 11.995", 0.25],
  ["M17.01 7L17 7", 0.88],
  ["M7.01 7L7 7", 0.13],
  ["M19.01 5L19 5", 0.88],
  ["M5.01 5L5 5", 0.13],
  ["M12 2V5", 1],
] as const;
const CHECK = [
  "M4 12H4.01",
  "M6 14H6.01",
  "M8 16H8.01",
  "M10 18H10.01",
  "M12 16H12.01",
  "M14 14H14.01",
  "M16 12H16.01",
  "M18 10H18.01",
  "M20 8H20.01",
  "M22 6H22.01",
];

const SHAKE = [0, -9, 8, -6, 4, -2, 0].map((x) => ({ transform: `translateX(${x}px)` }));
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function WaitlistForm() {
  const F = WAITLIST.form;
  const uid = useId();
  const boxRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [error, setError] = useState<string>();
  const [status, setStatus] = useState<"idle" | "processing" | "success">("idle");
  const [seed, setSeed] = useState("");
  const [seen, setSeen] = useState(false);
  // Off in the prerendered HTML (server snapshot false): without JavaScript the button would put the email in the URL.
  const hydrated = useSyncExternalStore(noSubscribe, isClient, isServer);
  const reduced = useReducedMotion();
  const turnstile = useTurnstile();
  const busy = status !== "idle";

  // The button's light comes on the first time the box is well in view.
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.9 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  function fail(message: string, shake: boolean) {
    setError(message);
    if (shake && !reduced)
      boxRef.current?.animate(SHAKE, { duration: 440, easing: "cubic-bezier(0.36, 0.07, 0.19, 0.97)" });
    inputRef.current?.focus();
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    const invalid = validateEmail(email);
    if (invalid) return fail(invalid, true);
    setError(undefined);
    setSeed(email.trim());
    setStatus("processing");
    const turnstileToken = await turnstile.getToken();
    if (TURNSTILE_ON && !turnstileToken) {
      setStatus("idle");
      fail(turnstile.hasFailed() ? TURNSTILE_FAILED : TURNSTILE_PENDING, false);
      if (turnstile.hasFailed()) turnstile.reset();
      return;
    }
    // At least a moment of spinner, so a fast answer doesn't flicker.
    const [result] = await Promise.all([
      submitForm({ type: "waitlist", email: email.trim() }, { website, turnstileToken }),
      wait(reduced ? 0 : 600),
    ]);
    turnstile.reset();
    if (result.ok) {
      setEmail("");
      setStatus("success");
    } else {
      setStatus("idle");
      fail(failureMessage(result), false);
    }
  }

  function again() {
    setStatus("idle");
    setSeed("");
    requestAnimationFrame(() => inputRef.current?.focus());
  }

  const describedBy = [`${uid}-privacy`, error && `${uid}-error`].filter(Boolean).join(" ");
  return (
    <form noValidate onSubmit={onSubmit} className="relative mx-auto flex w-full max-w-md flex-col gap-8 text-left">
      <label htmlFor={`${uid}-email`} className="label text-ink">
        {F.label}
      </label>
      <div
        ref={boxRef}
        className={`relative flex items-center gap-8 rounded-8 border bg-surface-200 p-4 pl-16 transition-colors duration-200 ease-out has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-focus-ring ${
          error ? "border-alert" : "border-border has-[input:focus]:border-ink-muted"
        }`}
      >
        <input
          ref={inputRef}
          id={`${uid}-email`}
          type="email"
          name="email"
          autoComplete="email"
          inputMode="email"
          placeholder={F.placeholder}
          value={email}
          disabled={busy}
          onChange={(e) => {
            setEmail(e.target.value);
            if (error) setError(undefined);
          }}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className={`body-md h-40 min-w-0 flex-1 bg-transparent text-ink outline-none transition-opacity duration-150 ease-out placeholder:text-ink-muted ${
            status === "success" ? "opacity-0" : status === "processing" ? "opacity-50" : ""
          }`}
        />

        {status === "success" && (
          <span
            aria-hidden="true"
            className="body-md pointer-events-none absolute inset-y-0 right-48 left-16 flex items-center overflow-hidden"
          >
            {reduced ? <span className="text-accent">{F.doneLine}</span> : <ScrambleText seed={seed} to={F.doneLine} />}
          </span>
        )}

        <LightButton
          lit={hydrated && (seen || busy)}
          busy={busy}
          disabled={!hydrated || busy}
          reduced={reduced}
          overlay={
            <>
              {status === "processing" && (
                <span aria-hidden="true" className="absolute inset-0 grid place-items-center">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" className="fw-spin">
                    {SPINNER.map(([d, o]) => (
                      <path key={d} d={d} opacity={o} stroke="currentColor" strokeWidth="2" strokeLinecap="square" />
                    ))}
                  </svg>
                </span>
              )}
              {status === "success" && (
                <span aria-hidden="true" className="absolute inset-0 grid place-items-center">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                    {CHECK.map((d, i) => (
                      <path
                        key={d}
                        d={d}
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="square"
                        className="fw-dot"
                        style={{ animationDelay: `${i * 34}ms` }}
                      />
                    ))}
                  </svg>
                </span>
              )}
            </>
          }
        >
          <span aria-hidden={busy} className={busy ? "opacity-0" : ""}>
            {F.join}
          </span>
          {busy && <span className="sr-only">{status === "processing" ? F.sending : F.doneLine}</span>}
        </LightButton>
      </div>

      {error && <ErrorText id={`${uid}-error`}>{error}</ErrorText>}
      {status === "success" ? (
        <p id={`${uid}-privacy`} className="body-sm mt-8 text-center text-ink">
          {F.done}{" "}
          <button
            type="button"
            onClick={again}
            className="label inline-flex min-h-32 items-center text-accent underline decoration-border underline-offset-4 hover:decoration-accent"
          >
            {F.again}
          </button>
        </p>
      ) : (
        <p id={`${uid}-privacy`} className="caption mt-8 text-center text-ink-muted">
          {F.privacy}
        </p>
      )}
      {/* Announced once, in full; the scramble itself is hidden from screen readers. */}
      <p role="status" className="sr-only">
        {status === "success" ? `${F.doneLine} ${F.done}` : ""}
      </p>
      <noscript>
        <p className="body-sm text-ink">{F.noScript}</p>
      </noscript>
      <Honeypot value={website} onChange={setWebsite} />
      {/* Not display:none when empty: the check starts when this box comes near the screen, which a hidden box never does. */}
      <div ref={turnstile.container} />
    </form>
  );
}

/** The waitlist block at the top of the footer, and the band of light behind the whole footer. */
export function FooterWaitlist() {
  return (
    <section
      id={SECTION_IDS.waitlist}
      tabIndex={-1}
      aria-labelledby="waitlist-heading"
      className="mx-auto flex max-w-3xl scroll-mt-64 flex-col items-center text-center outline-none"
    >
      <div className="flex flex-wrap items-center justify-center gap-x-12 gap-y-8">
        <p className="overline text-accent">{WAITLIST.overline}</p>
        <StatusBadge status="planned" />
      </div>
      <h2 id="waitlist-heading" className="display-lg mt-16 text-balance">
        {WAITLIST.title}
      </h2>
      <p className="body-lg mt-16 max-w-xl text-balance">{WAITLIST.lead}</p>
      <div className="mt-40 w-full">
        <WaitlistForm />
      </div>
    </section>
  );
}

/** The band, exported so the footer can pin it to its own bottom edge. */
export function FooterLight() {
  const reduced = useReducedMotion();
  return <LightBand reduced={reduced} />;
}
