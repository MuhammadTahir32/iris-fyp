import { Section } from "../components/Section";
import { SECTION_IDS } from "../content/site";

// Section shells so navigation works end to end. Each is replaced by its real content in tasks 3–7.

const SHELLS = [
  { id: SECTION_IDS.problem, title: "The problem" },
  { id: SECTION_IDS.how, title: "How it works" },
  { id: SECTION_IDS.features, title: "Six features" },
  { id: SECTION_IDS.privacy, title: "Privacy and safety" },
  { id: SECTION_IDS.why, title: "Why I.R.I.S." },
  { id: SECTION_IDS.roadmap, title: "Roadmap" },
  { id: SECTION_IDS.team, title: "Team" },
  { id: SECTION_IDS.app, title: "The Android app" },
  { id: SECTION_IDS.contact, title: "Get in touch" },
];

export function Placeholders() {
  return (
    <>
      {SHELLS.map((s, i) => (
        <Section key={s.id} id={s.id} title={s.title} className={i % 2 === 1 ? "bg-surface-200" : ""}>
          <p className="body-lg mt-24 max-w-2xl">This section is being written. Check back soon.</p>
        </Section>
      ))}
    </>
  );
}
