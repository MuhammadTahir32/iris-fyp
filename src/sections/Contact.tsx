import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Section } from "../components/Section";
import { CONTACT } from "../content/contact";
import { SECTION_IDS } from "../content/site";

// docs/REDESIGN_PLAN.md §5, "Get in touch": the lead on the left, the question flow on the right (one column on
// phones). The Android app and its waitlist moved to their own section on 2026-12-14 (src/sections/AndroidApp.tsx).
// The question flow is its own chunk, fetched as the section comes within about a screen; until then (and in
// the prerendered HTML) a card of the same size holds its place.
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
    // The app section above shares this surface, so a 1px rule marks where Get in touch begins.
    <Section id={SECTION_IDS.contact} title={CONTACT.title} className="border-t border-border">
      <div className="mt-24 grid items-start gap-32 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-48">
        <p ref={anchor} className="body-lg max-w-3xl">
          {CONTACT.lead}
        </p>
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
