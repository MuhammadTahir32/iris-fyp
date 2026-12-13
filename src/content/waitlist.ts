// The waitlist at the top of the footer (docs/REDESIGN_PLAN.md §5, "Footer"; moved there from its own App section
// on 2026-12-14). The APK is not out yet (spec: a signed APK with the Phase 1 release), so the only action is
// joining the waitlist.

export const WAITLIST = {
  overline: "Android app",
  title: "Join the waitlist.",
  lead: "Runs on the wearer's phone and every caregiver's. It lands as a signed APK with Phase 1, and the waitlist hears first.",
  form: {
    label: "Your email",
    placeholder: "you@example.com",
    join: "Join",
    sending: "Joining",
    privacy: "Only for I.R.I.S. updates. Ask any time and we'll delete it.",
    noScript: "Joining needs JavaScript. You can also find us through the Linktree below.",
    // Ends in a full stop on purpose: it becomes the small flicker of light (src/components/ui/footer-waitlist.tsx).
    doneLine: "You're on the list.",
    done: "We'll email you when the app, or a family pilot, is ready.",
    again: "Add another email",
  },
} as const;
