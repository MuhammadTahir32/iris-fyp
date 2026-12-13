import { useEffect, useRef, useState } from "react";
import plate1024a from "../../assets/why/plate-1024.avif";
import plate1024 from "../../assets/why/plate-1024.webp";
import plate1600a from "../../assets/why/plate-1600.avif";
import plate1600 from "../../assets/why/plate-1600.webp";
import plate2048a from "../../assets/why/plate-2048.avif";
import plate2048 from "../../assets/why/plate-2048.webp";
import plateBlur from "../../assets/why/plate-blur.webp";
import { WHY, type ChatLine } from "../../content/why";
import "../../styles/why-scene.css";

// The "Why I.R.I.S." laptop scene, adapted from the team's iris_mac.html: a photo of a laptop on a desk with a
// chat playing out on its screen, a slow camera push, mist and a vignette, looping every 10 s like a video.
// Styles in src/styles/why-scene.css (approved exception, this section only). The chat advances only while the
// scene is on screen, the tab is visible and the visitor hasn't paused it (WCAG 2.2.2). The prerendered page, and
// reduced motion until the visitor presses play, show the finished chat, still.

const visibleAt = (t: number) => WHY.chat.map((m: ChatLine) => t >= m.at && t < (m.until ?? WHY.clearAt));
const key = (v: boolean[]) => v.map((b) => (b ? 1 : 0)).join("");

// Phones crop the photo to about twice the screen width; larger screens up to the window width.
const SIZES = "(max-width: 767px) 210vw, 100vw";

export function WhyScene({ paused }: { paused: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(() => visibleAt(WHY.still));
  const [running, setRunning] = useState(false);
  const pausedRef = useRef(paused);
  /** Re-checks whether the loop should run; set by the effect below, called when `paused` changes. */
  const syncRef = useRef<() => void>(() => {});

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let t = 0;
    let last = 0;
    let raf = 0;
    let onScreen = false;
    let current = key(visibleAt(WHY.still)); // what the prerendered page shows; the loop starts from 0 s

    const frame = (now: number) => {
      t = (t + Math.min(now - last, 100) / 1000) % WHY.loop;
      last = now;
      const next = visibleAt(t);
      const k = key(next);
      if (k !== current) {
        current = k;
        setShown(next);
      }
      raf = requestAnimationFrame(frame);
    };
    const sync = () => {
      const run = onScreen && !pausedRef.current && document.visibilityState === "visible";
      setRunning(run);
      if (run && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      } else if (!run && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };
    syncRef.current = sync;

    const io = new IntersectionObserver(
      ([e]) => {
        onScreen = !!e?.isIntersecting;
        sync();
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    document.addEventListener("visibilitychange", sync);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
      cancelAnimationFrame(raf);
      syncRef.current = () => {};
    };
  }, []);

  useEffect(() => {
    pausedRef.current = paused;
    syncRef.current();
  }, [paused]);

  return (
    <div ref={root} className="why-scene" role="img" aria-label={WHY.label} data-paused={running ? undefined : ""}>
      <div className="why-cam" aria-hidden="true">
        <picture>
          <source
            type="image/avif"
            srcSet={`${plate1024a} 1024w, ${plate1600a} 1600w, ${plate2048a} 2048w`}
            sizes={SIZES}
          />
          <img
            src={plate1600}
            srcSet={`${plate1024} 1024w, ${plate1600} 1600w, ${plate2048} 2048w`}
            sizes={SIZES}
            width={2048}
            height={1365}
            alt=""
            loading="lazy"
            decoding="async"
          />
        </picture>
        <img className="why-blur" src={plateBlur} alt="" width={800} height={533} loading="lazy" decoding="async" />
        <div className="why-screen">
          <div className="why-win">
            <div className="why-bar">
              <i />
              {WHY.window}
            </div>
            <div className="why-list">
              {WHY.chat.map((m, i) => (
                <p
                  key={m.text}
                  className={`why-msg${(m as ChatLine).us ? " us" : ""}${(m as ChatLine).typing ? " why-dots" : ""}`}
                  hidden={!shown[i]}
                >
                  {m.text}
                </p>
              ))}
            </div>
            <div className="why-input">{WHY.input}</div>
          </div>
        </div>
      </div>
      <div className="why-mist" aria-hidden="true" />
      <div className="why-fx" aria-hidden="true" />
    </div>
  );
}
