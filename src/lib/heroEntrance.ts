import { prefersReducedMotion } from "./scroll";

// GSAP is the hero's only user, so it's a separate chunk. Requesting it at module load lets it
// download in parallel with React instead of after the first render.
const gsapModule = typeof window !== "undefined" && !prefersReducedMotion() ? import("gsap") : null;

/**
 * Hero entrance (the only GSAP use on the site): the subline and buttons rise 16px and fade in, in sequence,
 * ~525ms in total, ease-out, under a headline that is already visible (so the largest text paints at once).
 * Runs once on load. With reduced motion it does nothing and the content is simply shown (design file §9).
 *
 * The items start hidden via the `.js-hero` class set in index.html, so there's no flash before this runs.
 * A CSS fallback in index.css reveals them after 2s if GSAP never loads.
 */
export function playHeroEntrance(root: HTMLElement): () => void {
  const html = document.documentElement;
  const items = root.querySelectorAll<HTMLElement>("[data-hero-item]");
  const show = () => html.classList.remove("js-hero");

  if (!gsapModule || items.length === 0) {
    show();
    return () => {};
  }

  let cancelled = false;
  let revert = () => {};

  gsapModule
    .then(({ gsap }) => {
      if (cancelled) return;
      const ctx = gsap.context(() => {
        gsap.fromTo(
          items,
          { autoAlpha: 0, y: 16 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.45,
            stagger: 0.075,
            ease: "power2.out",
            clearProps: "transform,opacity,visibility",
            onStart: show,
          },
        );
      }, root);
      revert = () => ctx.revert();
    })
    .catch(show);

  return () => {
    cancelled = true;
    revert();
  };
}
