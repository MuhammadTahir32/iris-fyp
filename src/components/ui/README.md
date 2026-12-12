# components/ui

Reusable building blocks adapted from the reference components in the redesign brief (shadcn convention:
one component per file, styled with Tailwind, class names joined with `cn()` from `src/lib/utils.ts`).

They are rewritten for I.R.I.S.: design tokens only (no shadcn theme colours), Inter Tight / Inter,
the `motion` package instead of framer-motion, lucide icons, and a reduced-motion path for every animation.
See docs/REDESIGN_PLAN.md §3 for the few approved design-system exceptions.
