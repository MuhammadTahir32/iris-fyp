import AppHero from "../components/ui/app-hero";
import { SECTION_IDS } from "../content/site";

// "One app for the whole family" (docs/REDESIGN_PLAN.md §5, "Android app"): its own section since 2026-12-14,
// as tall as its content (not a full screen: with one line and one form, a screen-tall section left empty bands),
// between Team and Get in touch. Keeps the #android-app anchor, so the nav and the hero's "Join the waitlist" land here.
export function AndroidApp() {
  return (
    <section
      id={SECTION_IDS.app}
      tabIndex={-1}
      aria-labelledby="android-app-heading"
      className="scroll-mt-64 py-64 outline-none md:py-96 lg:py-128"
    >
      <AppHero />
    </section>
  );
}
