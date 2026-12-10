import { Section } from "../components/Section";
import { SECTION_IDS } from "../content/site";
import { PROBLEM, SOURCE, STATS } from "../content/problem";

export function Problem() {
  return (
    <Section id={SECTION_IDS.problem} title={PROBLEM.title} className="bg-surface-200">
      <div className="mt-24 grid gap-24 lg:grid-cols-2 lg:gap-64">
        <p className="body-lg">{PROBLEM.lead}</p>
        <p className="body-md">{PROBLEM.body}</p>
      </div>

      <dl className="mt-48 grid gap-32 md:mt-64 md:grid-cols-3 md:gap-48">
        {STATS.map((s) => (
          <div key={s.value} className="flex flex-col gap-8 border-t border-border pt-24">
            <dt className="display-lg text-accent">{s.value}</dt>
            <dd className="body-md m-0">{s.text}</dd>
          </div>
        ))}
      </dl>

      <p className="caption mt-32 text-ink-muted">
        Source:{" "}
        <a href={SOURCE.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
          {SOURCE.label}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </p>
    </Section>
  );
}
