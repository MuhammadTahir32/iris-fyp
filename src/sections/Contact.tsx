import { Link, Mail, Plus } from "lucide-react";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { ContactViewfinder } from "../components/ui/contact-viewfinder";
import type { FlowView } from "../components/ui/question-flow";
import { CONTACT } from "../content/contact";
import { SECTION_IDS } from "../content/site";

// docs/REDESIGN_PLAN.md §5, "Get in touch" (redesigned 2026-12-14 around Muizz's two-panel screenshot): one card
// with corner marks, two panels. Left: the title, the lead, the glasses' viewfinder (it shows how I.R.I.S. would
// introduce whoever is filling in the form) and the other ways to reach us. Right: the question flow, one
// question at a time. Stacked on phones and tablets, side by side from 1024px.
// The question flow is its own chunk, fetched as the section comes within about a screen; until then (and in
// the prerendered HTML) a panel of the same size holds its place, and the viewfinder waits for a name.
const QuestionFlow = lazy(() => import("../components/ui/question-flow"));

const DETAIL_ICONS = { mail: Mail, link: Link } as const;

function FlowPlaceholder() {
  return (
    <div className="flex min-h-[520px] flex-col">
      <p className="heading-sm">{CONTACT.flow.kind.title}</p>
      <noscript>
        <p className="body-md mt-16">{CONTACT.noScript}</p>
      </noscript>
    </div>
  );
}

/** The screenshot's crosshair marks, one on each corner of the card. */
const MARKS = ["-top-8 -left-8", "-top-8 -right-8", "-bottom-8 -left-8", "-bottom-8 -right-8"];

export function Contact() {
  const anchor = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [view, setView] = useState<FlowView | null>(null);
  useEffect(() => {
    const el = anchor.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return;
        setNear(true);
        io.disconnect();
      },
      { rootMargin: "100% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section
      id={SECTION_IDS.contact}
      aria-labelledby="contact-heading"
      tabIndex={-1}
      className="screen-section scroll-mt-64 border-t border-border py-48 outline-none md:py-80 lg:py-96"
    >
      <div className="page-x w-full">
        <div
          ref={anchor}
          className="relative grid rounded-4 border border-border bg-surface-200 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]"
        >
          {MARKS.map((pos) => (
            <Plus
              key={pos}
              size={16}
              strokeWidth={1.5}
              aria-hidden="true"
              className={`absolute ${pos} text-ink-muted`}
            />
          ))}

          <div className="flex flex-col gap-24 p-24 md:p-40 lg:border-r lg:border-border">
            <div>
              <h2 id="contact-heading" className="heading-lg">
                {CONTACT.title}
              </h2>
              <p className="body-lg mt-16 max-w-2xl">{CONTACT.lead}</p>
            </div>

            <ContactViewfinder view={view} />

            <ul className="m-0 grid list-none gap-16 p-0 md:grid-cols-2">
              {CONTACT.details.map((d) => {
                const Icon = DETAIL_ICONS[d.icon];
                const external = d.href.startsWith("http");
                return (
                  <li key={d.label} className="flex items-center gap-12">
                    <span className="flex size-40 shrink-0 items-center justify-center rounded-8 border border-border bg-surface-100">
                      <Icon size={20} strokeWidth={1.75} aria-hidden="true" className="text-accent" />
                    </span>
                    <span className="flex min-w-0 flex-col">
                      <span className="label text-ink">{d.label}</span>
                      <a
                        href={d.href}
                        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                        className="body-sm truncate text-ink-muted underline decoration-border underline-offset-4 transition-colors duration-150 ease-out hover:text-accent hover:decoration-accent"
                      >
                        {d.value}
                        {external && <span className="sr-only"> (opens in a new tab)</span>}
                      </a>
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="border-t border-border p-24 md:p-32 lg:border-t-0">
            {near ? (
              <Suspense fallback={<FlowPlaceholder />}>
                <QuestionFlow onView={setView} />
              </Suspense>
            ) : (
              <FlowPlaceholder />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
