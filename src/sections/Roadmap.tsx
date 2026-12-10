import { Section } from "../components/Section";
import { StatusBadge } from "../components/StatusBadge";
import { ROADMAP } from "../content/roadmap";
import { SECTION_IDS } from "../content/site";

export function Roadmap() {
  return (
    <Section id={SECTION_IDS.roadmap} title={ROADMAP.title}>
      <p className="body-lg mt-24 max-w-3xl">{ROADMAP.lead}</p>

      <ol className="relative mt-48 flex flex-col gap-40 md:mt-64">
        {/* the timeline line */}
        <span aria-hidden="true" className="absolute top-8 bottom-8 left-[5px] w-[1px] bg-border" />
        {ROADMAP.phases.map((p) => {
          const active = p.status === "in-progress" || p.status === "works";
          return (
            <li
              key={p.name}
              className="relative grid gap-12 pl-40 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-48"
            >
              <span
                aria-hidden="true"
                className={`absolute top-8 left-0 block size-12 rounded-full border ${
                  active ? "border-accent bg-accent" : "border-border bg-surface-100"
                }`}
              />
              <div className="flex flex-col items-start gap-12">
                <h3 className="heading-sm">{p.name}</h3>
                <StatusBadge status={p.status} />
              </div>
              <p className="body-md max-w-2xl">{p.text}</p>
            </li>
          );
        })}
      </ol>
    </Section>
  );
}
