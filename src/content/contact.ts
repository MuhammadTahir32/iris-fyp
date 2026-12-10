// "Get in touch" section and form copy.

export const CONTACT = {
  title: "Get in touch",
  lead: "We're looking for incubation, pilot partners and advice from people who care for someone living with dementia. Tell us who you are and what you have in mind.",
  audiences: [
    "Investors and incubators, including NIC Sialkot",
    "Universities, clinicians and researchers",
    "Families and caregivers",
    "Press",
  ],
  audiencesHeading: "We'd like to hear from",
  form: {
    kind: "I am…",
    kindPlaceholder: "Choose one",
    name: "Your name",
    organisation: "Organisation",
    email: "Email address",
    message: "Message",
    messageHint: "A few lines is plenty.",
    submit: "Send message",
    sending: "Sending…",
    privacy: "We store what you send so we can reply, and we don't share it. Ask us any time and we'll delete it.",
    successTitle: "Message sent",
    success: (name: string) => `Thanks, ${name}. We've got your message and will reply by email.`,
    another: "Send another message",
  },
};
