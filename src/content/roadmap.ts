import type { Status } from "../components/StatusBadge";

// Roadmap (spec §1, §9). Phases only, no dates. TEAM: update `status` as phases move.

export const ROADMAP = {
  title: "Where we're headed",
  lead: "Software first, then the glasses, then families in Pakistan. Want to help us get there?",
  phases: [
    {
      name: "Phase 1: software",
      status: "in-progress" as Status,
      text: "All six features working end to end on dev hardware: firmware, phone and caregiver app. Wraps at the 7th-semester evaluation.",
    },
    {
      name: "Phase 2: hardware",
      status: "planned" as Status,
      text: "We build the actual glasses, hook them up to Phase 1 and stress-test battery, heat and comfort. Then a usability session with healthy older volunteers, if the university approves.",
    },
    {
      name: "Final defence",
      status: "planned" as Status,
      text: "We put the finished glasses up against our targets and present what we find.",
    },
    {
      name: "Beyond the project",
      status: "planned" as Status,
      text: "Incubation, pilot partners and a path to families in Pakistan. This is where you come in.",
    },
  ],
};
