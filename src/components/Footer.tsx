import { ArrowUpRight } from "lucide-react";
import { FOOTER, SITE } from "../content/site";
import { Container } from "./Section";
import { Logo } from "./Logo";
import { FooterLight, FooterWaitlist } from "./ui/footer-waitlist";

// docs/REDESIGN_PLAN.md §5, "Footer" (redesigned 2026-12-14 around the brief's ember footer CTA). A dark scene in
// both themes (data-theme="dark" scopes the dark token values to the footer, as the design file allows for night
// scenes), flat, no gradient. On top, the Android app waitlist; under a rule, the logo and its one-line tagline
// with three plain text links (the Linktree, GitHub, UMT Sialkot), then the standard line and the copyright.
// A soft band of teal light runs along the bottom edge, behind the text.

// Read once when the module loads, not during render (keeps render pure and the prerender stable).
const YEAR = new Date().getFullYear();

export function Footer() {
  return (
    <footer data-theme="dark" className="relative overflow-hidden bg-surface-100 text-ink [color-scheme:dark]">
      <Container className="relative z-10 pt-96 pb-40 md:pt-128 md:pb-48">
        <FooterWaitlist />

        <div className="mt-80 border-t border-border pt-32 md:mt-96">
          {/* -ml-8: the logo file has ~8px of air on its left; this lines the eye up with the text below. */}
          <p className="m-0 -ml-8">
            <Logo width={104} />
            <span className="sr-only">, {SITE.fullName}</span>
          </p>
          {/* The tagline and the links share a baseline from 1024px; below that the links go under the tagline. */}
          <div className="mt-12 flex flex-col gap-16 lg:flex-row lg:items-baseline lg:justify-between lg:gap-48">
            <p className="body-md">{FOOTER.tagline}</p>
            <ul aria-label="Elsewhere" className="flex flex-wrap gap-x-24 gap-y-8">
              {FOOTER.links.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="label group inline-flex min-h-32 items-center gap-4 text-ink underline decoration-border underline-offset-4 transition-colors duration-150 ease-out hover:text-accent hover:decoration-accent"
                  >
                    {l.label}
                    <ArrowUpRight
                      size={16}
                      strokeWidth={1.75}
                      aria-hidden="true"
                      className="text-ink-muted transition-colors duration-150 ease-out group-hover:text-accent"
                    />
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-32 flex flex-col gap-4 border-t border-border pt-24 md:flex-row md:items-center md:justify-between">
            <p className="body-sm font-semibold">{SITE.disclaimer}</p>
            <p className="caption text-ink-muted">
              © {YEAR} {SITE.copyright}
            </p>
          </div>
        </div>
      </Container>
      <FooterLight />
    </footer>
  );
}
