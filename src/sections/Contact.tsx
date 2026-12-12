import { Smartphone } from "lucide-react";
import { Section } from "../components/Section";
import { StatusBadge } from "../components/StatusBadge";
import { QuestionFlow } from "../components/ui/question-flow";
import { CONTACT } from "../content/contact";
import { SECTION_IDS } from "../content/site";

// docs/REDESIGN_PLAN.md §5, "Android app + Get in touch": one section. Left, the Android app (planned, the
// download disabled until the Phase 1 release); right, the question flow, which also handles the waitlist.
// The app block keeps the #android-app anchor so the nav and the hero's "Join the waitlist" still land here.
export function Contact() {
  const a = CONTACT.app;
  return (
    <Section id={SECTION_IDS.contact} title={CONTACT.title}>
      <p className="body-lg mt-24 max-w-3xl">{CONTACT.lead}</p>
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
        <QuestionFlow />
      </div>
    </Section>
  );
}
