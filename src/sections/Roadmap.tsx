import { useEffect, useRef, useState } from "react";
import { Section } from "../components/Section";
import { StatusBadge } from "../components/StatusBadge";
import { ROADMAP } from "../content/roadmap";
import { SECTION_IDS } from "../content/site";

// docs/REDESIGN_PLAN.md §5, "Roadmap": the four phases as pinned notes with a slight alternating tilt, joined
// by a drifting dashed path (approved exception, roadmap only). Phase numbers in Inter Tight. The phase in
// progress sits on the teal tint with a teal pin; planned phases are plain. From 768px the notes zigzag
// across two columns; on phones they stack with a short dashed link between them.

/** The pushpin (Tabler "pin-filled", MIT). */
function Pin({ className }: { className: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M16 3a1 1 0 0 1 .117 1.993l-.117 .007v4.764l1.894 3.789a1 1 0 0 1 .1 .331l.006 .116v2a1 1 0 0 1 -.883 .993l-.117 .007h-4v4a1 1 0 0 1 -1.993 .117l-.007 -.117v-4h-4a1 1 0 0 1 -.993 -.883l-.007 -.117v-2a1 1 0 0 1 .06 -.34l.046 -.107l1.894 -3.791v-4.762a1 1 0 0 1 -.117 -1.993l.117 -.007h8z" />
    </svg>
  );
}

/** Curved path through the pins: horizontal S-curves from one note to the next. */
function pathThrough(points: { x: number; y: number }[]) {
  return points.reduce((d, p, i) => {
    if (i === 0) return `M ${p.x} ${p.y}`;
    const a = points[i - 1]!;
    const mx = (a.x + p.x) / 2;
    return `${d} C ${mx} ${a.y}, ${mx} ${p.y}, ${p.x} ${p.y}`;
  }, "");
}

export function Roadmap() {
  const board = useRef<HTMLOListElement>(null);
  const pins = useRef<(HTMLSpanElement | null)[]>([]);
  const [path, setPath] = useState({ d: "", w: 0, h: 0 });
  const [run, setRun] = useState(false);

  // Draw the path through the pins' real positions (fluid layout), and redraw when the board resizes.
  useEffect(() => {
    const el = board.current;
    if (!el) return;
    const draw = () => {
      const box = el.getBoundingClientRect();
      const pts = pins.current.flatMap((p) => {
        if (!p) return [];
        const r = p.getBoundingClientRect();
        return [{ x: Math.round(r.left + r.width / 2 - box.left), y: Math.round(r.top + r.height / 2 - box.top) }];
      });
      setPath({ d: pts.length > 1 ? pathThrough(pts) : "", w: Math.round(box.width), h: Math.round(box.height) });
    };
    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => setRun(!!e?.isIntersecting));
    io.observe(el);
    return () => {
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  return (
    <Section id={SECTION_IDS.roadmap} title={ROADMAP.title}>
      <p className="body-lg mt-24 max-w-3xl">{ROADMAP.lead}</p>

      <ol
        ref={board}
        className="relative mx-auto mt-64 grid w-full gap-0 md:mt-80 md:grid-cols-2 md:gap-x-[10%] md:gap-y-48 xl:w-[88%]"
      >
        {/* The path (768px and up), behind the notes. */}
        {path.d && (
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 hidden size-full overflow-visible text-border md:block"
            viewBox={`0 0 ${path.w} ${path.h}`}
            data-run={run ? "" : undefined}
          >
            <path
              d={path.d}
              className="roadmap-path"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
            />
          </svg>
        )}

        {ROADMAP.phases.map((p, i) => {
          const current = p.status === "in-progress" || p.status === "works";
          const right = i % 2 === 1;
          return (
            <li key={p.name} className={`relative flex flex-col items-center ${right ? "md:mt-160" : ""}`}>
              {/* Phones: a short dashed link from the previous note. */}
              {i > 0 && (
                <span aria-hidden="true" className="mb-8 h-40 border-l-2 border-dashed border-border md:hidden" />
              )}
              <article
                className={`relative w-full max-w-[420px] rounded-12 border border-border bg-surface-100 p-8 pt-40 shadow-sm ${
                  right ? "-rotate-1 md:-rotate-2" : "rotate-1 md:rotate-2"
                }`}
              >
                <span
                  ref={(el) => {
                    pins.current[i] = el;
                  }}
                  className="absolute top-8 left-1/2 flex -translate-x-1/2 items-center justify-center"
                >
                  <Pin className={`size-24 ${current ? "text-accent" : "text-ink-muted"}`} />
                </span>
                <div
                  className={`flex flex-col rounded-8 border p-24 ${
                    current ? "border-accent bg-surface-200" : "border-border bg-surface-100"
                  }`}
                >
                  <div className="flex items-start justify-between gap-16">
                    <span
                      aria-hidden="true"
                      className={`heading-xl font-display leading-none tabular-nums ${current ? "text-accent" : "text-ink-muted"}`}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <StatusBadge status={p.status} />
                  </div>
                  <h3 className="heading-sm mt-24">
                    <span className="sr-only">Step {i + 1}: </span>
                    {p.name}
                  </h3>
                  <p className="body-sm mt-8">{p.text}</p>
                </div>
              </article>
            </li>
          );
        })}
      </ol>
    </Section>
  );
}
