import type { Status } from "../components/StatusBadge";

// Roadmap (spec §1, §9). Phases only, no dates. TEAM: update `status` as phases move.

export const ROADMAP = {
  title: "Roadmap",
  lead: "I.R.I.S. is a final year project with startup potential. It runs in two phases, and we're looking for support to take it further.",
  phases: [
    {
      name: "Phase 1: software",
      status: "in-progress" as Status,
      text: "All six features working end to end on development hardware: the glasses firmware, the phone's processing and the caregiver features. Ends at the 7th-semester evaluation.",
    },
    {
      name: "Phase 2: hardware",
      status: "planned" as Status,
      text: "Build the wearable glasses, connect them to the Phase 1 software, and test battery, heat and comfort. A usability session with healthy older volunteers, subject to university approval.",
    },
    {
      name: "Final defence",
      status: "planned" as Status,
      text: "Evaluate the working glasses against our targets and present the results.",
    },
    {
      name: "Beyond the project",
      status: "planned" as Status,
      text: "Incubation, pilot partners and a path to families in Pakistan. If you can help, we'd like to hear from you.",
    },
  ],
};
