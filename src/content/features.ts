import type { Status } from "../components/StatusBadge";

// The six features (spec §4). Benefits are written as aims (design file §3.1).
// TEAM: update `status` as work lands: "works" | "in-progress" | "partly" | "planned".
// `hears` is the product voice (design file §3): calm, name first, under about eight words.

export type FeatureId = "recognise" | "medication" | "meals" | "home" | "scenes" | "zone";

export type Feature = {
  id: FeatureId;
  name: string;
  /** Short name for the orbit labels. */
  short: string;
  /** Features that work together with this one (the "Connected features" links in the orbit card). */
  related: FeatureId[];
  description: string;
  hears: string;
  offline: string;
  status: Status;
};

export const FEATURES_INTRO = {
  title: "Six things it helps with",
  lead: "All six are being built for the Phase 1 demo, each to a defined working version. Status labels show where each one stands.",
};

export const FEATURES: Feature[] = [
  {
    id: "recognise",
    name: "Recognise loved ones",
    short: "Loved ones",
    related: ["home", "scenes"],
    description:
      "When a known face comes into view, I.R.I.S. says who it is and how they're related, in English or Urdu. A single press asks “who is this?”. If it isn't sure, it says so instead of guessing a name.",
    hears: "This is Sara, your daughter.",
    offline: "Works without internet",
    status: "in-progress",
  },
  {
    id: "medication",
    name: "Medication reminders",
    short: "Medication",
    related: ["meals"],
    description:
      "Caregivers set the schedule. At the set time the wearer hears a reminder and presses the button to acknowledge it. The log records the acknowledgement, not whether the medicine was taken.",
    hears: "Time for your evening medicine.",
    offline: "Works without internet; syncs later",
    status: "in-progress",
  },
  {
    id: "meals",
    name: "Daily meals",
    short: "Meals",
    related: ["medication", "scenes"],
    description:
      "Meal-time reminders, and one press photographs the plate. Caregivers see a timestamped meal log with photos.",
    hears: "It's time for lunch.",
    offline: "Photos upload when back online",
    status: "in-progress",
  },
  {
    id: "home",
    name: "Guide home",
    short: "Guide home",
    related: ["zone", "recognise"],
    description:
      "A long press, or leaving the safe area, starts assisted return: spoken reassurance, a prompt to wait or call, and live location shared with caregivers. It supports supervision and doesn't replace it.",
    hears: "You're okay. I've told Ali. Please wait here or call them.",
    offline: "Reassurance works offline; location needs mobile data",
    status: "in-progress",
  },
  {
    id: "scenes",
    name: "Scenes, objects and text",
    short: "Objects and text",
    related: ["recognise", "meals"],
    description:
      "A double press reads the text in front of the wearer or names nearby objects. With internet, an optional richer description. Not meant for reading medicine doses.",
    hears: "The label says: milk, one litre.",
    offline: "Text and objects work offline",
    status: "in-progress",
  },
  {
    id: "zone",
    name: "Safe zone alerts",
    short: "Safe zone",
    related: ["home"],
    description:
      "Caregivers set home and a safe-zone radius. If the wearer leaves it, caregivers get an alert with the location, and the wearer hears a gentle prompt.",
    hears: "Please stop and wait here.",
    offline: "Detection works offline; alerts need mobile data",
    status: "in-progress",
  },
];
