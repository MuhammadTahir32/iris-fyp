import { Section } from "../components/Section";
import { StatusBadge } from "../components/StatusBadge";
import { FEATURES, FEATURES_INTRO } from "../content/features";
import { SECTION_IDS } from "../content/site";

export function Features() {
  return (
    <Section id={SECTION_IDS.features} title={FEATURES_INTRO.title} className="bg-surface-200">
      <p className="body-lg mt-24 max-w-3xl">{FEATURES_INTRO.lead}</p>

      <ul className="mt-48 flex flex-col md:mt-64">
        {FEATURES.map((f) => (
          <li
            key={f.name}
            className="grid gap-16 border-t border-border py-32 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-48"
          >
            <div className="flex flex-col items-start gap-12">
              <h3 className="heading-md">{f.name}</h3>
              <StatusBadge status={f.status} />
            </div>

            <div className="flex flex-col gap-16">
              <p className="body-md">{f.description}</p>
              <figure className="m-0 rounded-8 bg-surface-100 px-16 py-12">
                <figcaption className="caption text-ink-muted">What the wearer hears</figcaption>
                <blockquote className="body-md m-0 mt-4 font-medium text-accent">“{f.hears}”</blockquote>
              </figure>
              <p className="caption text-ink-muted">{f.offline}</p>
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}
