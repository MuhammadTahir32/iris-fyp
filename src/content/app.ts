// The Android app section (docs/REDESIGN_PLAN.md §5, "Android app", split from Get in touch 2026-12-14): the title
// with its status, one line, the waitlist email box, and two drifting rows of emoji. The APK is not out yet
// (spec: a signed APK with the Phase 1 release), so the only action is joining the waitlist.

export const APP = {
  title: "One app for the whole family",
  lead: "Runs on the wearer's phone and every caregiver's. It lands as a signed APK with Phase 1, and the waitlist hears first.",
  form: {
    label: "Your email",
    placeholder: "you@example.com",
    join: "Join the waitlist",
    sending: "Joining…",
    privacy: "Only for I.R.I.S. updates. Ask any time and we'll delete it.",
    noScript: "Joining needs JavaScript. You can also find us through the Linktree at the bottom of the page.",
    doneTitle: "You're on the list!",
    done: "We'll email you when the app, or a family pilot, is ready.",
    again: "Add another email",
  },
  apkNote: "The APK download opens right here with the Phase 1 release.",
  // Fluent Emoji 3D (Microsoft, MIT licence), served from public/emoji. Decorative: hidden from screen readers.
  rows: [
    ["eye", "glasses", "ear", "speaker", "speaking-head", "brain", "camera"],
    ["phone", "bell", "pill", "plate", "house", "pushpin", "hugging"],
  ],
} as const;
