// Privacy and safety (spec §4 safety boundaries, §11 privacy and ethics; design file §3.1).

export const PRIVACY = {
  title: "How I.R.I.S. treats your data",
  privacy: [
    {
      key: "phone",
      title: "Faces stay on the wearer's phone",
      text: "Face data is made and kept on the wearer's phone. Enrolment photos only pass through the cloud to get there.",
    },
    {
      key: "consent",
      title: "Nobody's added without a yes",
      text: "Everyone agrees before they're enrolled. Remove someone and their data is wiped from every device.",
    },
    {
      key: "cloud",
      title: "The cloud is opt-in",
      text: "One photo, sent only on a button press, only when online and only if a caregiver switched it on.",
    },
    {
      key: "location",
      title: "Location stays in the family",
      text: "Only caregivers linked to the household can see it. Lost the phone? Unlink it and wipe it remotely.",
    },
  ],
  safetyHeading: "Where we draw the line",
  safety: [
    "It's an assistive prototype, not a medical device.",
    "Medication logs show a reminder was acknowledged, not that the medicine was taken.",
    "Text reading can be wrong. Never use it for medicine doses.",
    "Location features support supervision. They don't replace it.",
    "When recognition is unsure, it stays silent or says “I'm not sure.” It never guesses a name.",
    "Phase 1 testing uses team members and consenting volunteers only.",
  ],
} as const;
