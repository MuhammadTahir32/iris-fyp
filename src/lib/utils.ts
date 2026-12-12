import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Join class names and let later Tailwind classes win over earlier ones (the shadcn `cn` helper).
 * Components adapted from reference designs live in src/components/ui/ and use this.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
