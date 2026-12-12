import { useLayoutEffect, useRef } from "react";
import { AnchorLink } from "../components/AnchorLink";
import { Container } from "../components/Section";
import { CTA, SITE } from "../content/site";
import { playHeroEntrance } from "../lib/heroEntrance";
import { buttonPrimary, buttonSecondary } from "../lib/ui";

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  useLayoutEffect(() => (ref.current ? playHeroEntrance(ref.current) : undefined), []);

  return (
    <section
      ref={ref}
      id="top"
      tabIndex={-1}
      aria-labelledby="hero-heading"
      className="screen-section scroll-mt-64 py-64 outline-none md:py-128"
    >
      <Container>
        {/* The headline is visible from the first paint (it's the page's largest content, so it sets LCP);
            only the subline and buttons take part in the GSAP entrance. */}
        <h1 id="hero-heading" className="display-xl max-w-[22ch]">
          Smart glasses built to help people living with dementia recognise family and get through the day.
        </h1>
        <p data-hero-item className="body-lg mt-24 max-w-[60ch]">
          A camera, one button and a bone-conduction speaker on the glasses. The wearer's phone does the thinking and
          speaks back. Built at {SITE.place}.
        </p>
        <div data-hero-item className="mt-40 flex flex-col gap-12 md:flex-row">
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
