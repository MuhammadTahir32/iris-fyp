/**
 * Callback ref: moves keyboard focus to an element when it mounts (e.g. a form's success message,
 * which appears only after the form's exit animation). Stable, so it fires once per mount.
 */
export function focusOnMount(el: HTMLElement | null) {
  el?.focus();
}
