import { NAV_LINKS, SITE } from "../content/site";
import { TEAM } from "../content/team";
import { AnchorLink } from "./AnchorLink";
import { Container } from "./Section";
import { Logo } from "./Logo";

// Read once when the module loads, not during render (keeps render pure and the prerender stable).
const YEAR = new Date().getFullYear();

export function Footer() {
  return (
    <footer className="border-t border-border py-48 md:py-64">
      <Container>
        <div className="grid gap-40 md:grid-cols-3">
          <div className="flex flex-col gap-12">
            <Logo width={120} />
            <p className="body-sm">
              {SITE.fullName}. A final year project at {SITE.place}.
            </p>
          </div>

          <nav aria-label="Footer">
            <h2 className="heading-xs">On this page</h2>
            <ul className="mt-12 flex flex-col gap-8">
              {NAV_LINKS.map((l) => (
                <li key={l.id}>
                  <AnchorLink
                    to={l.id}
                    className="body-sm text-ink underline-offset-4 hover:text-accent hover:underline"
                  >
                    {l.label}
                  </AnchorLink>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="heading-xs">Team on LinkedIn</h2>
            <ul className="mt-12 flex flex-col gap-8">
              {TEAM.map((m) => (
                <li key={m.name}>
                  <a
                    href={m.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="body-sm text-ink underline-offset-4 hover:text-accent hover:underline"
                  >
                    {m.name}
                    <span className="sr-only"> on LinkedIn (opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-48 flex flex-col gap-8 border-t border-border pt-24 md:flex-row md:justify-between">
          <p className="body-sm font-semibold">{SITE.disclaimer}</p>
          <p className="caption text-ink-muted">
            © {YEAR} {SITE.copyright}
          </p>
        </div>
      </Container>
    </footer>
  );
}
