// Privacy and safety (spec §4 safety boundaries, §11 privacy and ethics; design file §3.1).

export const PRIVACY = {
  title: "Privacy and safety",
  lead: "I.R.I.S. handles faces, health routines and location, so we decided early what it does with that data and what it will never claim to do.",
  privacyHeading: "How it treats data",
  privacy: [
    {
      key: "phone",
      title: "Face matching stays on the wearer's phone",
      text: "The face data used for recognition is created and stored only on the wearer's phone. Enrolment photos pass through the cloud only to reach it.",
    },
    {
      key: "consent",
      title: "Consent before anyone is added",
      text: "Each person agrees before they are enrolled. Caregivers can remove a person, and their data is deleted from every device.",
    },
    {
      key: "cloud",
      title: "Cloud descriptions are opt-in",
      text: "A single photo is sent only on a button press, only when online, and only if a caregiver has turned the feature on.",
    },
    {
      key: "location",
      title: "Location stays in the family",
      text: "Location is visible only to the caregivers linked to that household. If the phone is lost, they can unlink and wipe it remotely.",
    },
  ],
  safetyHeading: "What it will not claim",
  safety: [
    "It is an assistive prototype, not a medical device.",
    "Medication logs record that a reminder was acknowledged, not that the medicine was taken.",
    "Text reading can be wrong and must not be used for medicine doses.",
    "Location features support supervision. They do not replace it.",
    "When recognition is unsure, it stays silent or says “I'm not sure.” It never guesses a name.",
    "Phase 1 testing uses team members and consenting volunteers only.",
  ],
} as const;
