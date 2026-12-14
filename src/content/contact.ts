// "Get in touch" (docs/REDESIGN_PLAN.md §5): one card, two even panels. Left: the title, the lead, what happens
// next in three steps, and how else to reach us. Right: the question flow (who's writing, then a name,
// organisation (optional), email and a message whose prompt fits who you are, a summary, then send). The app
// waitlist is in the footer (src/content/waitlist.ts).

export const CONTACT = {
  title: "Let's build this together",
  noScript: "These questions need JavaScript. You can email us instead, or find us through the Linktree.",
  lead: "Back us, run a pilot, or tell us what caring for someone taught you.",
  /** What happens next, beside the form. */
  steps: [
    { title: "Answer five quick questions", text: "Who you are, your name, organisation, email and a message." },
    { title: "Check it, then send", text: "You see everything before it goes, and can change any answer." },
    { title: "We reply by email", text: "To the address you give us, and for nothing else." },
  ],
  /** Other ways to reach us, at the foot of the left panel. */
  details: [
    {
      icon: "mail" as const,
      label: "Email",
      value: "manageprojectiris@gmail.com",
      href: "mailto:manageprojectiris@gmail.com",
    },
    {
      icon: "link" as const,
      label: "Everywhere else",
      value: "linktr.ee/allaboutiris",
      href: "https://linktr.ee/allaboutiris",
    },
  ],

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
    message: {
      title: "What would you like to tell us?",
      hint: "A few lines is plenty.",
      /** The hint, fitted to who's writing. */
      hints: {
        investor: "What would help you decide: a demo, the deck, or where we are on the roadmap?",
        incubator: "Tell us about your programme and what you look for in a team.",
        university: "What are you working on, and where might I.R.I.S. fit in?",
        press: "What's the story, and when's your deadline?",
        caregiver: "Tell us about the person you care for, as much or as little as you like.",
        other: "A few lines is plenty.",
      },
    },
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
