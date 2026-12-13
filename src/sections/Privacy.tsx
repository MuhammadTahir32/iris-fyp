import { CloudUpload, MapPinHouse, ShieldAlert, Smartphone, UserRoundCheck } from "lucide-react";
import { Section } from "../components/Section";
import { PRIVACY } from "../content/privacy";
import { SECTION_IDS } from "../content/site";

const ICONS = { phone: Smartphone, consent: UserRoundCheck, cloud: CloudUpload, location: MapPinHouse } as const;

// docs/REDESIGN_PLAN.md §5, "Privacy and safety": the four data promises as cards in a 2×2 grid straight under
// the title (revised 2026-12-13: no intro, no second heading), and the "Where we draw the line" panel (what it will
// not claim) filled with alert orange (approved exception: alert as a panel fill,
// here only; Muizz 2026-12-13). Text, icon, bullets and dividers use on-alert, the system's colour for content on
// an alert fill (5.2:1 light, 7.0:1 dark). The orange is always paired with the heading and the shield icon.
export function Privacy() {
  return (
    <Section id={SECTION_IDS.privacy} title={PRIVACY.title}>
      <div className="mt-48 grid gap-48 md:mt-64 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-32 xl:gap-48">
        <div className="flex flex-col">
          <ul className="grid flex-1 gap-16 md:grid-cols-2 lg:gap-24">
            {PRIVACY.privacy.map((p) => {
              const Icon = ICONS[p.key];
              return (
                <li key={p.key} className="flex flex-col rounded-12 border border-border bg-surface-200 p-24 lg:p-32">
                  <span className="flex size-48 items-center justify-center rounded-8 bg-surface-100 text-accent">
                    <Icon size={24} strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <h3 className="heading-xs mt-24">{p.title}</h3>
                  <p className="body-md mt-8">{p.text}</p>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="flex flex-col">
          <section aria-labelledby="will-not-claim" className="flex-1 rounded-12 bg-alert p-24 text-on-alert md:p-32">
            <div className="flex items-center gap-16">
              <span className="flex size-48 shrink-0 items-center justify-center rounded-8 border border-on-alert">
                <ShieldAlert size={24} strokeWidth={1.75} aria-hidden="true" />
              </span>
              <h3 id="will-not-claim" className="heading-md">
                {PRIVACY.safetyHeading}
              </h3>
            </div>
            <ul className="mt-24 flex flex-col">
              {PRIVACY.safety.map((s) => (
                <li
                  key={s}
                  className="body-md flex gap-12 border-t border-on-alert/40 py-12 first:border-t-0 first:pt-0"
                >
                  <span aria-hidden="true" className="mt-8 block size-8 shrink-0 rounded-full bg-on-alert" />
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </Section>
  );
}
