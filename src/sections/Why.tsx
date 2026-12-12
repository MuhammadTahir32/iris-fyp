import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import mp4 from "../assets/video/why-iris.mp4";
import poster from "../assets/video/why-iris-poster.jpg";
import webm from "../assets/video/why-iris.webm";
import { SECTION_IDS } from "../content/site";
import { WHY } from "../content/why";
import { prefersReducedMotion } from "../lib/scroll";

// docs/REDESIGN_PLAN.md §5, "Why I.R.I.S.": the whole section is the video. Muted and looping, it fills the
// screen below the nav and is cropped to fit. On portrait phones the height is capped at 1.4x the width so
// the cover crop never cuts into the chat on the laptop screen. It plays only
// while on screen, loads only as it comes near, and always has a pause button (WCAG 2.2.2). Reduced motion:
// the poster and a play button; nothing moves until the visitor asks.
export function Why() {
  const section = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  // false once the visitor pauses it (or prefers reduced motion), so scrolling back does not restart it.
  const wantPlay = useRef(true);
  const onScreen = useRef(false);

  useEffect(() => {
    const el = section.current;
    const v = video.current;
    if (!el || !v) return;
    if (prefersReducedMotion()) wantPlay.current = false;

    const sync = () => {
      if (onScreen.current && wantPlay.current && document.visibilityState === "visible") {
        v.play().catch(() => setPlaying(false)); // autoplay refused: the button still works
      } else v.pause();
    };
    // Start fetching a screen before it arrives, so it is ready when it scrolls in.
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return;
        near.disconnect();
        v.preload = "auto";
      },
      { rootMargin: "100% 0px" },
    );
    const seen = new IntersectionObserver(
      ([e]) => {
        onScreen.current = !!e?.isIntersecting;
        sync();
      },
      { threshold: 0.25 },
    );
    near.observe(el);
    seen.observe(el);
    document.addEventListener("visibilitychange", sync);
    return () => {
      near.disconnect();
      seen.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  const toggle = () => {
    const v = video.current;
    if (!v) return;
    if (v.paused) {
      wantPlay.current = true;
      v.play().catch(() => setPlaying(false));
    } else {
      wantPlay.current = false;
      v.pause();
    }
  };

  const Icon = playing ? Pause : Play;
  return (
    <section
      ref={section}
      id={SECTION_IDS.why}
      aria-labelledby={`${SECTION_IDS.why}-heading`}
      tabIndex={-1}
      data-theme="dark"
      className="relative isolate h-[min(calc(100svh-var(--space-64)),140vw)] min-h-[320px] md:h-[calc(100svh-var(--space-64))] scroll-mt-64 overflow-hidden bg-surface-100 outline-none"
    >
      <h2 id={`${SECTION_IDS.why}-heading`} className="sr-only">
        {WHY.title}
      </h2>
      <div id={`${SECTION_IDS.why}-transcript`} className="sr-only">
        {WHY.transcript.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>
      <video
        ref={video}
        className="absolute inset-0 size-full object-cover"
        muted
        loop
        playsInline
        preload="none"
        poster={poster}
        aria-label={WHY.video}
        aria-describedby={`${SECTION_IDS.why}-transcript`}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      >
        <source src={webm} type="video/webm" />
        <source src={mp4} type="video/mp4" />
      </video>
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? WHY.pause : WHY.play}
        className="absolute right-[var(--gutter)] bottom-24 flex size-48 cursor-pointer items-center justify-center rounded-full border border-border bg-surface-100 text-ink shadow-md transition-colors duration-150 ease-out hover:border-accent hover:text-accent md:bottom-32"
      >
        <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
      </button>
    </section>
  );
}
