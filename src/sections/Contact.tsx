import { Smartphone } from "lucide-react";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Section } from "../components/Section";
import { StatusBadge } from "../components/StatusBadge";
import { CONTACT } from "../content/contact";
import { SECTION_IDS } from "../content/site";

// docs/REDESIGN_PLAN.md §5, "Android app + Get in touch": one section. Left, the Android app (planned, the
// download disabled until the Phase 1 release); right, the question flow, which also handles the waitlist.
// The question flow is its own chunk, fetched as the section comes within about a screen; until then (and in
// the prerendered HTML) a card of the same size holds its place.
// The app block keeps the #android-app anchor so the nav and the hero's "Join the waitlist" still land here.
const QuestionFlow = lazy(() => import("../components/ui/question-flow"));

function FlowPlaceholder() {
  return (
    <div className="flex min-h-[520px] flex-col rounded-12 border border-border bg-surface-200 p-24 md:p-32">
      <p className="heading-sm">{CONTACT.flow.kind.title}</p>
      <noscript>
        <p className="body-md mt-16">{CONTACT.noScript}</p>
      </noscript>
    </div>
  );
}

export function Contact() {
  const a = CONTACT.app;
  const anchor = useRef<HTMLParagraphElement>(null);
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
    <Section id={SECTION_IDS.contact} title={CONTACT.title}>
      <p ref={anchor} className="body-lg mt-24 max-w-3xl">
        {CONTACT.lead}
      </p>
      <div className="mt-48 grid items-start gap-32 md:mt-64 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-48">
        <div
          id={SECTION_IDS.app}
          tabIndex={-1}
          aria-labelledby="android-app-heading"
          role="region"
          className="flex scroll-mt-80 flex-col items-start gap-24 rounded-12 border border-border bg-surface-100 p-24 outline-none md:p-32"
        >
          <span className="flex size-48 items-center justify-center rounded-8 bg-surface-200 text-accent">
            <Smartphone size={24} strokeWidth={1.75} aria-hidden="true" />
          </span>
          <div className="flex flex-col items-start gap-12">
            <h3 id="android-app-heading" className="heading-md">
              {a.title}
            </h3>
            <StatusBadge status="planned" />
          </div>
          <p className="body-md">{a.lead}</p>
          <div className="flex flex-col items-start gap-8">
            <button
              type="button"
              disabled
              aria-describedby="apk-note"
              className="button cursor-not-allowed rounded-6 border border-border px-24 py-12 text-ink-muted"
            >
              {a.download}
            </button>
            <p id="apk-note" className="body-sm text-ink-muted">
              {a.downloadNote}
            </p>
          </div>
        </div>
        {near ? (
          <Suspense fallback={<FlowPlaceholder />}>
            <QuestionFlow />
          </Suspense>
        ) : (
          <FlowPlaceholder />
        )}
      </div>
    </Section>
  );
}
