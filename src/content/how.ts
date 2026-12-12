// "How it works" copy (spec §1, §5). Three numbered steps in their real order: glasses → wearer's phone →
// caregivers' phones. Read left to right from 768px, top to bottom on phones.

export const HOW = {
  title: "How it works",
  lead: "The glasses see and listen for one button. The wearer's phone does the thinking. Family members stay connected from their own phones.",
  nodes: [
    {
      key: "glasses",
      name: "The glasses",
      description:
        "Light frames the wearer puts on each morning. They see what is in front of them and say the answer close to the ear.",
      points: ["A small camera", "One button", "A bone-conduction speaker"],
    },
    {
      key: "phone",
      name: "The wearer's phone",
      description: "The wearer's own phone does the thinking, on the device, so private moments stay private.",
      points: ["Recognises faces on the device", "Runs reminders and the safe zone", "Reads text and speaks back"],
    },
    {
      key: "caregivers",
      name: "Caregivers' phones",
      description: "Family members use the caregiver app on their own phones to set things up and stay in the loop.",
      points: ["Set up people, medicines and meals", "Get alerts and live location", "See the daily logs"],
    },
  ],
  /** How each step talks to the next: links[0] joins steps 1 and 2, links[1] joins steps 2 and 3. */
  links: ["Wi-Fi and Bluetooth", "Internet, when available"],
  offline:
    "The help the wearer gets in the moment runs on the phone, so it works without internet. The internet is only used to keep caregivers connected.",
} as const;
