import { Glasses, Smartphone, Users, WifiOff } from "lucide-react";
import { Fragment } from "react";
import { Section } from "../components/Section";
import { HOW } from "../content/how";
import { SECTION_IDS } from "../content/site";

const ICONS = { glasses: Glasses, phone: Smartphone, caregivers: Users } as const;

/** A labelled connector between two diagram nodes: vertical on phones, horizontal from 1024px. */
function Link({ label }: { label: string }) {
  return (
    <div className="flex w-full items-center gap-16 py-8 pl-32 lg:flex-col lg:justify-center lg:gap-8 lg:px-8 lg:py-0 lg:pl-8">
      <span aria-hidden="true" className="block h-48 w-[1px] bg-border lg:h-[1px] lg:w-full" />
      <span className="caption text-ink-muted lg:text-center">{label}</span>
    </div>
  );
}

export function HowItWorks() {
  return (
    <Section id={SECTION_IDS.how} title={HOW.title}>
      <p className="body-lg mt-24 max-w-3xl">{HOW.lead}</p>

      <figure className="mt-48 md:mt-64">
        <ol className="grid lg:grid-cols-[1fr_minmax(96px,128px)_1fr_minmax(96px,128px)_1fr] lg:items-stretch">
          {HOW.nodes.map((node, i) => {
            const Icon = ICONS[node.key];
            const central = node.key === "phone";
            return (
              <Fragment key={node.key}>
                <li
                  className={`flex flex-col gap-16 rounded-8 border bg-surface-100 p-24 ${
                    central ? "border-accent" : "border-border"
                  }`}
                >
                  <Icon size={24} strokeWidth={1.75} className="text-accent" aria-hidden="true" />
                  <h3 className="heading-sm">{node.name}</h3>
                  <ul className="body-sm flex flex-col gap-8">
                    {node.points.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                </li>
                {i < HOW.links.length && (
                  <li aria-hidden="true" className="flex list-none lg:items-center">
                    <Link label={HOW.links[i]} />
                  </li>
                )}
              </Fragment>
            );
          })}
        </ol>
        <figcaption className="sr-only">
          The glasses connect to the wearer's phone over {HOW.links[0]}. The phone connects to caregivers' phones over
          the {HOW.links[1].toLowerCase()}.
        </figcaption>
      </figure>

      <p className="body-md mt-40 flex max-w-3xl items-start gap-12">
        <WifiOff size={20} strokeWidth={1.75} className="mt-2 shrink-0 text-accent" aria-hidden="true" />
        <span>{HOW.offline}</span>
      </p>
    </Section>
  );
}
