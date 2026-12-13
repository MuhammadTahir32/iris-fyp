// Why I.R.I.S. (docs/REDESIGN_PLAN.md §5): the section is the looping laptop scene alone, no visible text.
// It replaces the why_iris video (2026-12-13) and imitates it: a chat plays out on the laptop screen, every
// 10 seconds. `at` / `until` are seconds into the loop. TEAM: edit the chat here; keep `label` in step with it,
// since it is what screen readers announce for the scene.

export type ChatLine = { text: string; at: number; until?: number; us?: boolean; typing?: boolean };

export const WHY = {
  title: "Why I.R.I.S.",
  window: "Client",
  input: "iMessage",
  /** Seconds in one loop, and when the chat clears before it starts again. */
  loop: 10,
  clearAt: 9.4,
  /** Moment shown when motion is reduced (and in the prerendered page): the finished chat. */
  still: 7,
  chat: [
    { text: "Why I.R.I.S.?", at: 0.6 },
    { text: "Low cost", at: 2.1, us: true },
    { text: "Works without internet", at: 2.9, us: true },
    { text: "English and Urdu", at: 3.7, us: true },
    { text: "A full caregiver workflow", at: 4.5, us: true },
    { text: "•••", at: 5.4, until: 6.5, typing: true },
    { text: "Wow. I’m impressed.", at: 6.5 },
  ] satisfies ChatLine[],
  label:
    "A chat on a laptop. Someone asks: Why I.R.I.S.? We reply: low cost, works without internet, English and Urdu, and a full caregiver workflow. They answer: Wow, I’m impressed.",
  play: "Play the animation",
  pause: "Pause the animation",
} as const;
