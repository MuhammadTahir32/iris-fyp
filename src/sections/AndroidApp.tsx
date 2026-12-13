import AppHero from "../components/ui/app-hero";
import { SECTION_IDS } from "../content/site";

// "One app for the whole family" (docs/REDESIGN_PLAN.md §5, "Android app"): its own section since 2026-12-14,
// between Team and Get in touch. Keeps the #android-app anchor, so the nav and the hero's "Join the waitlist" land here.
export function AndroidApp() {
  return (
    <section
      id={SECTION_IDS.app}
      tabIndex={-1}
      aria-labelledby="android-app-heading"
      className="ar-section screen-section scroll-mt-64 overflow-hidden py-48 outline-none md:py-80 lg:py-96"
    >
      <AppHero />
    </section>
  );
}
