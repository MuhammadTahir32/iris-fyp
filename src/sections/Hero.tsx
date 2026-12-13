import { useEffect, useRef } from "react";
import bandMp4 from "../assets/hero/eye-band.mp4";
import bandWebm from "../assets/hero/eye-band.webm";
import wideMp4 from "../assets/hero/eye-wide.mp4";
import wideWebm from "../assets/hero/eye-wide.webm";
import { AnchorLink } from "../components/AnchorLink";
import { Container } from "../components/Section";
import { CTA, SITE } from "../content/site";
import { buttonPrimary, buttonSecondary } from "../lib/ui";

// Hero (docs/REDESIGN_PLAN.md §5): always dark, with the team's looping eye video as its background (an eye opens,
// the I.R.I.S. glasses build up from code glyphs, the eye blinks, the glasses dissolve, the eye closes; 12 s, no
// sound). Laptops and up: the text on the left, the video on the right, sized to the screen and shifted so the eye
// stays clear of the text; its edges fade into the background inside the video file (scripts/hero-video.mjs).
// Phones and tablets: a 5:4 crop around the eye sits across the top, its bottom fading into the page, with the
// text below. The text rises in once on load (CSS, index.css), so it is there without JavaScript too.
// Approved by Muizz (§3): the video plays under reduced motion as well, and has no pause control. It only stops
// while the hero is off screen or the tab is hidden, to save battery.

const BAND = "(max-width: 1023px)";

export function Hero() {
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    let visible = true;
    const sync = () => {
      if (visible && document.visibilityState === "visible") el.play().catch(() => {});
      else el.pause();
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting;
      sync();
    });
    observer.observe(el);
    document.addEventListener("visibilitychange", sync);
    // <source media> is only read when the video loads: reload it when the window crosses the phone/laptop line.
    const band = window.matchMedia(BAND);
    const reselect = () => el.load();
    band.addEventListener("change", reselect);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      band.removeEventListener("change", reselect);
    };
  }, []);

  return (
    <section
      id="top"
      tabIndex={-1}
      aria-labelledby="hero-heading"
      data-hero-dark=""
      data-theme="dark"
      className="relative isolate -mt-64 flex min-h-svh flex-col overflow-hidden bg-surface-100 text-ink outline-none lg:justify-center lg:pt-64"
    >
      {/* Decorative: muted, inline and looping, so browsers autoplay it without JavaScript. Each <source> is
          picked once when the page loads (phones and tablets get the band crop). */}
      <video
        ref={video}
        aria-hidden="true"
        tabIndex={-1}
        autoPlay
        muted
        loop
        playsInline
        disablePictureInPicture
        disableRemotePlayback
        preload="auto"
        className="pointer-events-none aspect-[16/10] w-full object-cover object-[50%_75%] md:aspect-[5/4] md:object-bottom md:max-h-[60svh] lg:absolute lg:top-1/2 lg:right-[-2vw] lg:-z-10 lg:aspect-video lg:max-h-none lg:w-[min(84vw,177.78svh)] lg:-translate-y-1/2"
      >
        <source media={BAND} src={bandWebm} type="video/webm" />
        <source media={BAND} src={bandMp4} type="video/mp4" />
        <source src={wideWebm} type="video/webm" />
        <source src={wideMp4} type="video/mp4" />
      </video>

      <Container className="pb-48 max-lg:-mt-32 lg:py-96">
        <div className="lg:max-w-[46%]">
          <h1 id="hero-heading" className="hero-rise display-xl max-w-[20ch]">
            Smart glasses built to help people living with dementia recognise family and get through the day.
          </h1>
          <p className="hero-rise body-lg mt-16 max-w-[56ch] md:mt-24">
            A camera, one button and a bone-conduction speaker on the glasses. The wearer's phone does the thinking and
            speaks back. Built at {SITE.place}.
          </p>
          <div className="hero-rise mt-32 flex flex-col gap-12 md:mt-40 md:flex-row">
            <AnchorLink to={CTA.contact.id} className={buttonPrimary}>
              {CTA.contact.label}
            </AnchorLink>
            <AnchorLink to={CTA.waitlist.id} className={buttonSecondary}>
              {CTA.waitlist.label}
            </AnchorLink>
          </div>
        </div>
      </Container>
    </section>
  );
}
