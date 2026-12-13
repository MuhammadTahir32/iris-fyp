import { Pause, Play } from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import { WhyScene } from "../components/ui/why-scene";
import { SECTION_IDS } from "../content/site";
import { WHY } from "../content/why";
import { prefersReducedMotion } from "../lib/scroll";

// docs/REDESIGN_PLAN.md §5, "Why I.R.I.S.": the whole section is the looping laptop scene (it replaced the
// why_iris video on 2026-12-13 and keeps its frame). It fills the screen below the nav and is cropped around the
// laptop; on portrait phones the height is capped at 1.75x the width (the laptop screen then spans ~92% of it) so the crop never cuts into the chat. The
// round button pauses and resumes it (WCAG 2.2.2). Reduced motion starts it paused on the finished chat.
const noSubscribe = () => () => {};

export function Why() {
  // Plays unless the visitor prefers reduced motion, until they press the button. (false in the prerender.)
  const reduced = useSyncExternalStore(noSubscribe, prefersReducedMotion, () => false);
  const [choice, setChoice] = useState<boolean | null>(null);
  const paused = choice ?? reduced;
  const Icon = paused ? Play : Pause;
  return (
    <section
      id={SECTION_IDS.why}
      aria-labelledby={`${SECTION_IDS.why}-heading`}
      tabIndex={-1}
      data-theme="dark"
      className="relative isolate h-[min(calc(100svh-var(--space-64)),175vw)] min-h-[320px] scroll-mt-64 overflow-hidden bg-surface-100 outline-none md:h-[calc(100svh-var(--space-64))]"
    >
      <h2 id={`${SECTION_IDS.why}-heading`} className="sr-only">
        {WHY.title}
      </h2>
      <WhyScene paused={paused} />
      <button
        type="button"
        onClick={() => setChoice(!paused)}
        aria-label={paused ? WHY.play : WHY.pause}
        className="absolute right-[var(--gutter)] bottom-24 z-10 flex size-48 cursor-pointer items-center justify-center rounded-full border border-border bg-surface-100 text-ink shadow-md transition-colors duration-150 ease-out hover:border-accent hover:text-accent md:bottom-32"
      >
        <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
      </button>
    </section>
  );
}
