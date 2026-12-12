import { lazy, Suspense, useSyncExternalStore } from "react";
import { Section } from "../components/Section";
import { StatusBadge } from "../components/StatusBadge";
import { FEATURES, FEATURES_INTRO } from "../content/features";
import { SECTION_IDS } from "../content/site";
import { prefersReducedMotion } from "../lib/scroll";

// The orbit (and the three.js eye inside it) is its own chunk, so it costs nothing in the first download.
const FeatureOrbit = lazy(() => import("../components/ui/feature-orbit"));

const noSubscribe = () => () => {};
/** True once running in the browser with motion allowed. The prerendered HTML (and reduced motion) get the list. */
const useOrbit = () =>
  useSyncExternalStore(
    noSubscribe,
    () => !prefersReducedMotion(),
    () => false,
  );

/** The plain list: prerendered HTML, no-JS, reduced motion, and the moment before the orbit chunk arrives. */
function FeatureList() {
  return (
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
  );
}

export function Features() {
  const orbit = useOrbit();
  return (
    <Section id={SECTION_IDS.features} title={FEATURES_INTRO.title} className="bg-surface-200">
      <p className="body-lg mt-24 max-w-3xl">{FEATURES_INTRO.lead}</p>
      {orbit ? (
        <Suspense fallback={<FeatureList />}>
          <FeatureOrbit features={FEATURES} />
        </Suspense>
      ) : (
        <FeatureList />
      )}
    </Section>
  );
}
