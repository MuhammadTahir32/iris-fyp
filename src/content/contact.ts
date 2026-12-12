// "Get in touch": the Android app block and the question-flow contact card (docs/REDESIGN_PLAN.md §5).
// The flow branches on the first answer: the waitlist asks for an email only; everyone else gives a name,
// organisation (optional), email and message, checks a summary, then sends.

export const CONTACT = {
  title: "Get in touch",
  noScript:
    "These questions need JavaScript. You can also reach the founders on LinkedIn, linked at the bottom of the page.",
  lead: "We're looking for incubation, pilot partners and advice from people who care for someone living with dementia. Answer a few short questions and we'll reply by email.",
  app: {
    title: "The Android app",
    lead: "One app runs on the wearer's phone and on each caregiver's phone. It arrives as a signed APK with the Phase 1 release.",
    download: "Download the APK",
    downloadNote: "Available with the Phase 1 release. Join the waitlist and we'll email you when it's ready.",
  },
  flow: {
    label: "Contact questions",
    step: (n: number, total: number) => `Question ${n} of ${total}`,
    reviewStep: "Check and send",
    kind: {
      title: "What brings you here?",
      options: [
        {
          id: "waitlist",
          label: "Join the app waitlist",
          description: "An email when the app or a family pilot is ready.",
        },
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
      waitlistTitle: "Where should we email you when the app is ready?",
      hint: "We'll only use it to reply.",
      waitlistHint: "We'll use it only for I.R.I.S. updates.",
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
    join: "Join the waitlist",
    sending: "Sending…",
    privacy: "We store what you send so we can reply, and we don't share it. Ask us any time and we'll delete it.",
    done: {
      inquiryTitle: "Message sent",
      inquiry: (name: string) => `Thanks, ${name}. We've got your message and will reply by email.`,
      waitlistTitle: "You're on the list",
      waitlist: "We'll email you when the app or a pilot with families is ready.",
      again: "Start again",
    },
  },
};
