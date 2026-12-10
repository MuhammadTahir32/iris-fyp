import Lenis from "lenis";

let lenis: Lenis | null = null;

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Start Lenis smooth scrolling. Skipped entirely when the visitor prefers reduced motion. */
export function initSmoothScroll(): () => void {
  if (prefersReducedMotion()) return () => {};
  lenis = new Lenis({ autoRaf: true, lerp: 0.12 });
  return () => {
    lenis?.destroy();
    lenis = null;
  };
}

/** Pause page scrolling (e.g. while the mobile menu is open). */
export function lockScroll(locked: boolean) {
  if (lenis) {
    if (locked) lenis.stop();
    else lenis.start();
  }
  document.documentElement.style.overflow = locked ? "hidden" : "";
}

/**
 * Scroll to a section by id, update the URL hash, and move keyboard focus to it
 * so screen-reader and keyboard users continue from the right place.
 */
export function scrollToId(id: string) {
  const target = id === "top" ? null : document.getElementById(id);
  if (id !== "top" && !target) return;

  if (lenis) {
    // Lenis honours the sections' scroll-margin-top (scroll-mt-64 = nav height), so no extra offset.
    lenis.scrollTo(target ?? 0);
  } else if (target) {
    target.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
  } else {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }

  history.pushState(null, "", id === "top" ? location.pathname : `#${id}`);
  const focusEl = target ?? document.getElementById("top");
  focusEl?.focus({ preventScroll: true });
}
