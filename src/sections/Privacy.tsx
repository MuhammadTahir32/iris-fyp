import { CloudUpload, MapPinHouse, ShieldAlert, Smartphone, UserRoundCheck } from "lucide-react";
import { Section } from "../components/Section";
import { PRIVACY } from "../content/privacy";
import { SECTION_IDS } from "../content/site";

const ICONS = { phone: Smartphone, consent: UserRoundCheck, cloud: CloudUpload, location: MapPinHouse } as const;

// docs/REDESIGN_PLAN.md §5, "Privacy and safety": the four data promises as cards in a 2×2 grid, and the
// "What it will not claim" panel outlined in alert orange (approved exception: alert as a panel accent,
// here only). The orange is always paired with the heading and the shield icon; the text stays ink.
export function Privacy() {
  return (
    <Section id={SECTION_IDS.privacy} title={PRIVACY.title}>
      <p className="body-lg mt-24 max-w-3xl">{PRIVACY.lead}</p>

      <div className="mt-48 grid gap-48 md:mt-64 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-32 xl:gap-48">
        <div className="flex flex-col">
          <h3 className="heading-md">{PRIVACY.privacyHeading}</h3>
          <ul className="mt-24 grid flex-1 gap-16 md:grid-cols-2 lg:gap-24">
            {PRIVACY.privacy.map((p) => {
              const Icon = ICONS[p.key];
              return (
                <li key={p.key} className="flex flex-col rounded-12 border border-border bg-surface-200 p-24 lg:p-32">
                  <span className="flex size-48 items-center justify-center rounded-8 bg-surface-100 text-accent">
                    <Icon size={24} strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <h4 className="heading-xs mt-24">{p.title}</h4>
                  <p className="body-md mt-8">{p.text}</p>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="flex flex-col">
          {/* Spacer keeps the panel's top level with the cards on wide screens. */}
          <div aria-hidden="true" className="heading-md invisible hidden lg:block">
            &nbsp;
          </div>
          <section
            aria-labelledby="will-not-claim"
            className="flex-1 rounded-12 border border-alert bg-surface-100 p-24 md:p-32 lg:mt-24"
          >
            <div className="flex items-center gap-16">
              <span className="flex size-48 shrink-0 items-center justify-center rounded-8 border border-alert text-alert">
                <ShieldAlert size={24} strokeWidth={1.75} aria-hidden="true" />
              </span>
              <h3 id="will-not-claim" className="heading-md">
                {PRIVACY.safetyHeading}
              </h3>
            </div>
            <ul className="mt-24 flex flex-col">
              {PRIVACY.safety.map((s) => (
                <li key={s} className="body-md flex gap-12 border-t border-border py-12 first:border-t-0 first:pt-0">
                  <span aria-hidden="true" className="mt-8 block size-8 shrink-0 rounded-full bg-alert" />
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
