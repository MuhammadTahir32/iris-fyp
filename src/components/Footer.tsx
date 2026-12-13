import { GraduationCap } from "lucide-react";
import { SITE } from "../content/site";
import { SUPERVISORS, TEAM } from "../content/team";
import { GitHubIcon, LinkedInIcon } from "./BrandIcons";
import { Container } from "./Section";
import { Logo } from "./Logo";

// docs/REDESIGN_PLAN.md §5, "Footer" (adapted from the brief's footer block, with real content only): the logo
// and one line on what I.R.I.S. is, the four founders and the two supervisors on LinkedIn, the project's GitHub
// repository and the UMT Sialkot campus, then the standard line and the copyright. No section link columns (the nav has them).

// Read once when the module loads, not during render (keeps render pure and the prerender stable).
const YEAR = new Date().getFullYear();

const outLink =
  "inline-flex min-h-40 items-center gap-8 rounded-6 border border-border bg-surface-100 px-12 py-8 text-ink transition-colors duration-150 ease-out hover:border-accent hover:text-accent";

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface-200 py-48 md:py-64">
      <Container>
        <div className="grid gap-40 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-64">
          <div className="flex flex-col items-start gap-16">
            <Logo width={120} />
            <p className="body-md max-w-xl">
              {SITE.fullName}: smart glasses and a phone app that help people living with dementia recognise family and
              get through the day. A final year project at {SITE.place}.
            </p>
          </div>

          <div className="grid gap-32 md:grid-cols-[minmax(0,1fr)_auto] lg:gap-48">
            <div>
              <h2 className="label text-ink-muted">The founders on LinkedIn</h2>
              <ul className="mt-12 flex flex-wrap gap-8">
                {TEAM.map((m) => (
                  <li key={m.name}>
                    <a href={m.linkedin} target="_blank" rel="noopener noreferrer" className={`label ${outLink}`}>
                      <LinkedInIcon className="size-16 text-accent" />
                      {m.name.split(" ")[0]}
                      <span className="sr-only">
                        {" "}
                        {m.name.split(" ").slice(1).join(" ")} on LinkedIn (opens in a new tab)
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
              <h2 className="label mt-24 text-ink-muted">The supervisors on LinkedIn</h2>
              <ul className="mt-12 flex flex-wrap gap-8">
                {SUPERVISORS.map((m) => (
                  <li key={m.name}>
                    <a href={m.linkedin} target="_blank" rel="noopener noreferrer" className={`label ${outLink}`}>
                      <LinkedInIcon className="size-16 text-accent" />
                      {m.name}
                      <span className="sr-only"> on LinkedIn (opens in a new tab)</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="label text-ink-muted">The project</h2>
              <ul className="mt-12 flex flex-wrap gap-8 md:flex-col md:items-start">
                <li>
                  <a href={SITE.repo} target="_blank" rel="noopener noreferrer" className={`label ${outLink}`}>
                    <GitHubIcon className="size-16" />
                    Source code on GitHub
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
                <li>
                  <a href={SITE.university} target="_blank" rel="noopener noreferrer" className={`label ${outLink}`}>
                    <GraduationCap size={16} strokeWidth={1.75} aria-hidden="true" className="text-accent" />
                    UMT Sialkot Campus
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-48 flex flex-col gap-8 border-t border-border pt-24 md:flex-row md:items-center md:justify-between">
          <p className="body-sm font-semibold">{SITE.disclaimer}</p>
          <p className="caption text-ink-muted">
            © {YEAR} {SITE.copyright}
          </p>
        </div>
      </Container>
    </footer>
  );
}
