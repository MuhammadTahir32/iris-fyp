// "Get in touch": the question-flow contact card (docs/REDESIGN_PLAN.md §5). Who's writing, then a name,
// organisation (optional), email and message, a summary, then send. The app and its waitlist have their own
// section since 2026-12-14 (src/content/app.ts).

export const CONTACT = {
  title: "Let's build this together",
  noScript: "These questions need JavaScript. You can also find us through the Linktree at the bottom of the page.",
  lead: "Want to back us, run a pilot, or share what caring for someone with dementia taught you? We're all ears. A few quick questions, then we reply by email.",
  flow: {
    label: "Contact questions",
    step: (n: number, total: number) => `Question ${n} of ${total}`,
    reviewStep: "Check and send",
    kind: {
      title: "What brings you here?",
      options: [
        { id: "investor", label: "Investor" },
        { id: "incubator", label: "Incubator or accelerator", description: "Including NIC Sialkot." },
        { id: "university", label: "University or research" },
        { id: "press", label: "Press" },
        { id: "caregiver", label: "Family member or caregiver" },
        { id: "other", label: "Something else" },
      ],
      error: "Choose one to continue.",
      keys: "Tip: press a letter to choose.",
    },
    name: { title: "What's your name?" },
    organisation: { title: "Which organisation are you with?", hint: "Optional. Skip it if it doesn't apply." },
    email: {
      title: "What's your email address?",
      hint: "We'll only use it to reply.",
    },
    message: { title: "What would you like to tell us?", hint: "A few lines is plenty." },
    review: {
      title: "Check your message",
      change: "Change",
      labels: { kind: "Who", name: "Name", organisation: "Organisation", email: "Email", message: "Message" },
      none: "Not given",
    },
    previous: "Previous",
    next: "Next",
    skip: "Skip",
    send: "Send message",
    sending: "Sending…",
    privacy: "We store what you send so we can reply, and we don't share it. Ask us any time and we'll delete it.",
    done: {
      inquiryTitle: "Message sent!",
      inquiry: (name: string) => `Thanks, ${name}. It's in our inbox and we'll reply by email.`,
      again: "Start again",
    },
  },
};
