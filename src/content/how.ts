// "How it works" copy (spec §1, §5). The diagram reads left to right on desktop, top to bottom on phones.

export const HOW = {
  title: "How it works",
  lead: "The glasses see and listen for one button. The wearer's phone does the thinking. Family members stay connected from their own phones.",
  nodes: [
    {
      key: "glasses",
      name: "The glasses",
      points: ["A small camera", "One button", "A bone-conduction speaker"],
    },
    {
      key: "phone",
      name: "The wearer's phone",
      points: ["Recognises faces on the device", "Runs reminders and the safe zone", "Reads text and speaks back"],
    },
    {
      key: "caregivers",
      name: "Caregivers' phones",
      points: ["Set up people, medicines and meals", "Get alerts and live location", "See the daily logs"],
    },
  ],
  links: ["Wi-Fi and Bluetooth", "Internet, when available"],
  offline:
    "The help the wearer gets in the moment runs on the phone, so it works without internet. The internet is only used to keep caregivers connected.",
} as const;
