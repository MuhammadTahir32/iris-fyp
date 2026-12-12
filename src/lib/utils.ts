import { clsx, type ClassValue } from "clsx";

/**
 * Join class names (the shadcn `cn` helper). Components adapted from reference designs live in
 * src/components/ui/ and use this. Unlike shadcn's version it does not run tailwind-merge: every class
 * here is written by us and never needs overriding, and tailwind-merge would cost ~8 KB of the
 * 120 KB first-download budget (docs/REDESIGN_PLAN.md §4).
 */
export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}
