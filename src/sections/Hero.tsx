import { AnchorLink } from "../components/AnchorLink";
import { Container } from "../components/Section";
import { CTA, SITE } from "../content/site";
import { buttonPrimary, buttonSecondary } from "../lib/ui";

export function Hero() {
  return (
    <section id="top" tabIndex={-1} aria-labelledby="hero-heading" className="scroll-mt-64 py-64 outline-none md:py-128">
      <Container>
        <h1 id="hero-heading" className="display-xl max-w-4xl">
          Smart glasses built to help people living with dementia recognise family and get through the day.
        </h1>
        <p className="body-lg mt-24 max-w-2xl">
          A camera, one button and a bone-conduction speaker on the glasses. The wearer's phone does the thinking and
          speaks back. Built at {SITE.place}.
        </p>
        <div className="mt-40 flex flex-col gap-12 md:flex-row">
          <AnchorLink to={CTA.contact.id} className={buttonPrimary}>
            {CTA.contact.label}
          </AnchorLink>
          <AnchorLink to={CTA.waitlist.id} className={buttonSecondary}>
            {CTA.waitlist.label}
          </AnchorLink>
        </div>
      </Container>
    </section>
  );
}
