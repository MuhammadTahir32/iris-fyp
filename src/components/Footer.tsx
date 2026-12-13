import { ArrowUpRight } from "lucide-react";
import { FOOTER, SITE } from "../content/site";
import { Container } from "./Section";
import { Logo } from "./Logo";
import { FooterLight, FooterWaitlist } from "./ui/footer-waitlist";

// docs/REDESIGN_PLAN.md §5, "Footer" (redesigned 2026-12-14 around the brief's ember footer CTA). A dark scene in
// both themes (data-theme="dark" scopes the dark token values to the footer, as the design file allows for night
// scenes), flat, no gradient. On top, the Android app waitlist; then, separated by space alone (no rules), two
// rows: the logo and its one-line tagline with three plain text links (the Linktree, GitHub, UMT Sialkot), then
// the standard line and the copyright. Teal light rises from the bottom edge behind the text and fades out.

// Read once when the module loads, not during render (keeps render pure and the prerender stable).
const YEAR = new Date().getFullYear();

export function Footer() {
  return (
    <footer data-theme="dark" className="relative overflow-hidden bg-surface-100 text-ink [color-scheme:dark]">
      <Container className="relative z-10 pt-96 pb-40 md:pt-128 md:pb-48">
        <FooterWaitlist />

        {/* No rules: space alone separates the waitlist from the rows below, so the footer reads as one piece. */}
        <div className="mt-96 flex flex-col gap-24 md:mt-128">
          {/* Row 1: the logo and its line on the left, the links on the right (stacked below 1024px). */}
          <div className="flex flex-col gap-16 lg:flex-row lg:items-center lg:justify-between lg:gap-48">
            <div className="flex flex-col items-start gap-8 md:flex-row md:items-center md:gap-24">
              {/* -ml-8: the logo file has ~8px of air on its left; this lines the eye up with the text below. */}
              <p className="m-0 -ml-8">
                <Logo width={104} />
                <span className="sr-only">, {SITE.fullName}</span>
              </p>
              <p className="body-md">{FOOTER.tagline}</p>
            </div>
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

          {/* Row 2: the standard line and the copyright (the logo above already says whose). */}
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <p className="body-sm font-semibold">{SITE.disclaimer}</p>
            <p className="caption text-ink-muted">© {YEAR}</p>
          </div>
        </div>
      </Container>
      <FooterLight />
    </footer>
  );
}
