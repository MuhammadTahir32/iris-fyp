import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "../../lib/scroll";

// Very faint "matrix" rain for the hero gate (approved exception, docs/REDESIGN_PLAN.md §3): sparse columns
// of teal glyphs drifting down slowly on the dark surface. Minimal on purpose: low alpha, slow, ~30 fps.
// Off entirely under reduced motion.

const GLYPHS = "0123456789ABCDEFIRIS".split("");
const CELL = 20; // px between columns and rows
const FPS = 30;

export function CodeRain({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || prefersReducedMotion()) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const styles = getComputedStyle(canvas);
    const accent = styles.getPropertyValue("--accent").trim();
    const bg = styles.getPropertyValue("--surface-100").trim();
    const mono = styles.getPropertyValue("--font-system-mono").trim();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    let cols: { y: number; speed: number; on: boolean }[] = [];
    const size = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      cols = Array.from({ length: Math.ceil(w / CELL) }, () => ({
        y: Math.random() * -h,
        speed: 0.35 + Math.random() * 0.5,
        on: Math.random() < 0.55, // keep it sparse
      }));
    };
    size();
    const observer = new ResizeObserver(size);
    observer.observe(canvas);

    let raf = 0;
    let last = 0;
    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      if (now - last < 1000 / FPS) return;
      last = now;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      // fade the previous frame into the background to leave short trails
      ctx.globalAlpha = 0.12;
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      ctx.globalAlpha = 1;
      ctx.font = `13px ${mono}`;
      ctx.fillStyle = accent;
      cols.forEach((c, i) => {
        if (!c.on) return;
        ctx.globalAlpha = 0.16 + Math.random() * 0.12;
        ctx.fillText(GLYPHS[(Math.random() * GLYPHS.length) | 0], i * CELL + 4, c.y);
        c.y += CELL * c.speed;
        if (c.y > h + CELL) {
          c.y = -Math.random() * h * 0.5;
          c.on = Math.random() < 0.55;
        }
      });
      ctx.globalAlpha = 1;
    };
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none block size-full ${className}`} />;
}
