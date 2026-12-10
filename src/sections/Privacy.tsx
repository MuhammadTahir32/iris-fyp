import { ShieldCheck } from "lucide-react";
import { Section } from "../components/Section";
import { PRIVACY } from "../content/privacy";
import { SECTION_IDS } from "../content/site";

export function Privacy() {
  return (
    <Section id={SECTION_IDS.privacy} title={PRIVACY.title}>
      <p className="body-lg mt-24 max-w-3xl">{PRIVACY.lead}</p>

      <div className="mt-48 grid gap-48 md:mt-64 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-64">
        <div>
          <h3 className="heading-md">{PRIVACY.privacyHeading}</h3>
          <dl className="mt-24 grid gap-x-32 gap-y-24 md:grid-cols-2">
            {PRIVACY.privacy.map((p) => (
              <div key={p.title} className="border-t border-border pt-16">
                <dt className="heading-xs">{p.title}</dt>
                <dd className="body-md m-0 mt-8">{p.text}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="self-start rounded-12 bg-surface-200 p-24 md:p-32">
          <h3 className="heading-md flex items-center gap-12">
            <ShieldCheck size={24} strokeWidth={1.75} className="shrink-0 text-accent" aria-hidden="true" />
            {PRIVACY.safetyHeading}
          </h3>
          <ul className="mt-24 flex flex-col gap-16">
            {PRIVACY.safety.map((s) => (
              <li key={s} className="body-md flex gap-12">
                <span aria-hidden="true" className="mt-8 block size-8 shrink-0 rounded-full bg-accent" />
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}
