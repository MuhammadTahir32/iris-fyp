import { Section } from "../components/Section";
import { SECTION_IDS } from "../content/site";
import { WHY } from "../content/why";

export function Why() {
  return (
    <Section id={SECTION_IDS.why} title={WHY.title} className="bg-surface-200">
      <p className="body-lg mt-24 max-w-3xl">{WHY.lead}</p>

      <dl className="mt-48 grid gap-x-48 gap-y-32 md:mt-64 md:grid-cols-2">
        {WHY.aims.map((a) => (
          <div key={a.title} className="border-t border-border pt-16">
            <dt className="heading-sm">{a.title}</dt>
            <dd className="body-md m-0 mt-8">{a.text}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-64">
        <h3 className="heading-md">{WHY.targetsHeading}</h3>
        <ul className="mt-24 flex flex-col gap-16">
          {WHY.targets.map((t) => (
            <li key={t.value} className="flex flex-col gap-4 md:flex-row md:items-baseline md:gap-16">
              <span className="label shrink-0 font-semibold text-accent md:w-80">Target</span>
              <span className="body-md">
                <strong className="font-semibold">{t.value}</strong> {t.text}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-64">
        <h3 className="heading-md">{WHY.priorHeading}</h3>
        {/* Phones: one stacked entry per work. From 768px: a three-column table. */}
        <ul className="mt-24 flex flex-col md:hidden">
          {WHY.prior.map((p) => (
            <li key={p.name} className="flex flex-col gap-8 border-t border-border py-16">
              <p className="body-sm font-semibold">{p.name}</p>
              <p className="body-sm">{p.what}</p>
              <p className="body-sm">
                <span className="font-semibold">How I.R.I.S. differs: </span>
                {p.diff}
              </p>
            </li>
          ))}
        </ul>
        <div className="mt-24 hidden md:block">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-border">
                <th scope="col" className="label py-12 pr-24 align-bottom">
                  Work
                </th>
                <th scope="col" className="label py-12 pr-24 align-bottom">
                  What it does
                </th>
                <th scope="col" className="label py-12 align-bottom">
                  How I.R.I.S. differs
                </th>
              </tr>
            </thead>
            <tbody>
              {WHY.prior.map((p) => (
                <tr key={p.name} className="border-b border-border align-top">
                  <th scope="row" className="body-sm py-16 pr-24 font-semibold md:w-1/4">
                    {p.name}
                  </th>
                  <td className="body-sm py-16 pr-24">{p.what}</td>
                  <td className="body-sm py-16">{p.diff}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Section>
  );
}
