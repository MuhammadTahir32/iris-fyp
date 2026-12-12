import { m } from "motion/react";
import { Glasses, Smartphone, Users, WifiOff } from "lucide-react";
import { Section } from "../components/Section";
import { HOW } from "../content/how";
import { SECTION_IDS } from "../content/site";

const ICONS = { glasses: Glasses, phone: Smartphone, caregivers: Users } as const;

/** The connecting line draws itself once, in reading order; reduced motion shows it complete (MotionConfig). */
const DRAW = { duration: 0.6, ease: [0, 0, 0.2, 1] } as const;

/** Numbered step circle (approved exception: the order is real). */
function StepNumber({ n }: { n: number }) {
  return (
    <span
      aria-hidden="true"
      className="heading-sm relative z-10 flex size-40 shrink-0 items-center justify-center rounded-full border border-accent bg-surface-100 font-display text-accent tabular-nums ring-8 ring-surface-100"
    >
      {n}
    </span>
  );
}

export function HowItWorks() {
  const steps = HOW.nodes;
  return (
    <Section id={SECTION_IDS.how} title={HOW.title}>
      <p className="body-lg mt-24 max-w-3xl">{HOW.lead}</p>

      <figure className="mt-48 md:mt-64">
        {/* Row of numbers on one line, aligned with the card columns below (768px and up). */}
        <div aria-hidden="true" className="relative mb-24 hidden md:block">
          <m.span
            className="absolute top-1/2 left-[16.667%] h-[1px] w-[66.667%] origin-left bg-border"
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, amount: 1 }}
            transition={DRAW}
          />
          <div className="relative grid grid-cols-3 gap-24 lg:gap-32">
            {steps.map((s, i) => (
              <div key={s.key} className="flex justify-center">
                <StepNumber n={i + 1} />
              </div>
            ))}
          </div>
          {/* How each step reaches the next, on the line between their numbers. */}
          {HOW.links.map((label, i) => (
            <span
              key={label}
              className="caption absolute bottom-full mb-8 -translate-x-1/2 text-center text-nowrap text-ink-muted"
              style={{ left: `${(i + 1) * 33.333}%` }}
            >
              {label}
            </span>
          ))}
        </div>

        <ol className="grid gap-0 md:grid-cols-3 md:gap-24 lg:gap-32">
          {steps.map((step, i) => {
            const Icon = ICONS[step.key];
            return (
              <li key={step.key} className="relative flex gap-16 md:block">
                {/* Phones: a line from this number down to the next one. */}
                {i < steps.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="absolute top-[calc(var(--space-40)/2)] -bottom-[calc(var(--space-40)/2)] left-[calc(var(--space-40)/2)] w-[1px] bg-border md:hidden"
                  />
                )}
                <div className="md:hidden">
                  <StepNumber n={i + 1} />
                </div>
                <div className="flex min-w-0 flex-1 flex-col pb-8 md:h-full md:pb-0">
                  <article className="group flex h-full flex-col rounded-8 border border-border bg-surface-100 p-24 transition-[translate,box-shadow,background-color,border-color] duration-150 ease-out hover:-translate-y-4 hover:border-accent hover:shadow-md motion-reduce:hover:translate-y-0 lg:p-32 dark:hover:bg-surface-200">
                    <span className="flex size-48 items-center justify-center rounded-6 bg-surface-200 text-accent dark:group-hover:bg-surface-100">
                      <Icon size={24} strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    <h3 className="heading-sm mt-24">
                      <span className="sr-only">Step {i + 1}: </span>
                      {step.name}
                    </h3>
                    <p className="body-md mt-8 mb-24 text-ink-muted">{step.description}</p>
                    <ul className="mt-auto flex flex-col gap-12 border-t border-border pt-24">
                      {step.points.map((p) => (
                        <li key={p} className="body-sm flex items-start gap-12">
                          <span
                            aria-hidden="true"
                            className="mt-[0.45em] flex size-12 shrink-0 items-center justify-center rounded-full border border-accent"
                          >
                            <span className="size-4 rounded-full bg-accent" />
                          </span>
                          <span>{p}</span>
                        </li>
                      ))}
                    </ul>
                  </article>
                  {/* Phones: the link to the next step sits on the line, between the cards. */}
                  {i < HOW.links.length && (
                    <p aria-hidden="true" className="caption py-16 text-ink-muted md:hidden">
                      {HOW.links[i]}
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
        <figcaption className="sr-only">
          Step 1, the glasses, connect to step 2, the wearer's phone, over {HOW.links[0]}. The phone connects to step 3,
          caregivers' phones, over the {HOW.links[1].toLowerCase()}.
        </figcaption>
      </figure>

      <p className="body-md mt-40 flex max-w-3xl items-start gap-12">
        <WifiOff size={20} strokeWidth={1.75} className="mt-2 shrink-0 text-accent" aria-hidden="true" />
        <span>{HOW.offline}</span>
      </p>
    </Section>
  );
}
