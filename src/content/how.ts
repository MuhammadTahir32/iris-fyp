// "How it works" copy (spec §1, §5). Three numbered steps in their real order: glasses → wearer's phone →
// caregivers' phones. Read left to right from 768px, top to bottom on phones.

export const HOW = {
  title: "From one press to the family's phones",
  nodes: [
    {
      key: "glasses",
      name: "The glasses",
      description: "Light frames worn all day. They see what's in front and talk right by the ear.",
      points: ["A small camera", "One button", "A bone-conduction speaker"],
    },
    {
      key: "phone",
      name: "The wearer's phone",
      description: "Does all the thinking on the device, so faces and routines stay there.",
      points: ["Puts names to faces", "Runs reminders and the safe zone", "Reads text out loud"],
    },
    {
      key: "caregivers",
      name: "Caregivers' phones",
      description: "Family sets everything up in the caregiver app and gets pinged when something's up.",
      points: ["Set up people, medicines and meals", "Get alerts and live location", "Check the daily logs"],
    },
  ],
  /** How each step talks to the next: links[0] joins steps 1 and 2, links[1] joins steps 2 and 3. */
  links: ["Wi-Fi and Bluetooth", "Internet, when available"],
  offline: "Help in the moment runs on the phone, so it works offline. The internet only keeps the family in the loop.",
} as const;
