import { Link, Mail, Plus } from "lucide-react";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { CONTACT } from "../content/contact";
import { SECTION_IDS } from "../content/site";

// docs/REDESIGN_PLAN.md §5, "Get in touch" (redesigned 2026-12-14 around Muizz's two-panel screenshot): one card
// with corner marks, two even panels with the same padding. Left: the title, the lead, what happens next in three
// steps, and the other ways to reach us at the panel's foot. Right: the question flow, one question at a time,
// its buttons right under each question. Stacked on phones and tablets, side by side from 1024px; the section
// centres the card on the screen. From 1024px the card is at least as tall as its tallest step (the first
// question), so moving between questions never changes its height or moves it on the screen.
// The question flow is its own chunk, fetched as the section comes within about a screen; until then (and in
// the prerendered HTML) the first question's title holds its place.
const QuestionFlow = lazy(() => import("../components/ui/question-flow"));

const DETAIL_ICONS = { mail: Mail, link: Link } as const;

function FlowPlaceholder() {
  return (
    <div>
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
          className="relative grid grid-cols-1 rounded-4 border border-border bg-surface-200 lg:min-h-[600px] lg:grid-cols-2"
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

          <div className="flex flex-col p-24 md:p-40 lg:border-r lg:border-border">
            <h2 id="contact-heading" className="heading-lg">
              {CONTACT.title}
            </h2>
            <p className="body-lg mt-16 max-w-xl">{CONTACT.lead}</p>

            <ol className="m-0 mt-40 flex list-none flex-col gap-32 p-0">
              {CONTACT.steps.map((step, i) => (
                <li key={step.title} className="flex items-start gap-16">
                  <span className="label flex size-40 shrink-0 items-center justify-center rounded-8 border border-border bg-surface-100 text-accent">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="flex flex-col gap-4 pt-2">
                    <span className="heading-xs text-ink">{step.title}</span>
                    <span className="body-md text-ink">{step.text}</span>
                  </span>
                </li>
              ))}
            </ol>

            <ul className="m-0 mt-40 grid list-none gap-16 border-t border-border p-0 pt-24 md:grid-cols-2 lg:mt-auto">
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

          <div className="border-t border-border p-24 md:p-40 lg:border-t-0">
            {near ? (
              <Suspense fallback={<FlowPlaceholder />}>
                <QuestionFlow />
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
