// Shared class strings for controls (design file §7, §8): button text style, radius-6, ~150ms state changes.

const buttonBase =
  "button inline-flex cursor-pointer items-center justify-center gap-8 rounded-6 px-24 py-12 transition-colors duration-150 ease-out whitespace-nowrap";

export const buttonPrimary = `${buttonBase} border border-accent bg-accent text-on-accent hover:bg-ink hover:border-ink hover:text-surface-100`;

export const buttonSecondary = `${buttonBase} border border-border bg-surface-100 text-ink hover:bg-surface-200`;

export const navLink = "label text-ink transition-colors duration-150 ease-out hover:text-accent";
