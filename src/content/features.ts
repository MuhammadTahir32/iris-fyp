import type { Status } from "../components/StatusBadge";

// The six features (spec §4). Benefits are written as aims (design file §3.1). Keep each description to about
// 90 characters so it shows whole on the cards (three lines at the narrowest card), caveat included.
// TEAM: update `status` as work lands: "works" | "in-progress" | "partly" | "planned".
// `hears` is the product voice (design file §3): calm, name first, under about eight words.

export type FeatureId = "recognise" | "medication" | "meals" | "home" | "scenes" | "zone";

export type Feature = {
  id: FeatureId;
  name: string;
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
    description: "Says who's there and how they're related, in English or Urdu. If unsure, it says so.",
    hears: "This is Sara, your daughter.",
    offline: "Works without internet",
    status: "in-progress",
  },
  {
    id: "medication",
    name: "Medication reminders",
    description: "Family sets the times; one press confirms. It logs the press, not whether it was taken.",
    hears: "Time for your evening medicine.",
    offline: "Works without internet; syncs later",
    status: "in-progress",
  },
  {
    id: "meals",
    name: "Daily meals",
    description: "Mealtime nudges, and one press snaps the plate. Family gets a timestamped photo log.",
    hears: "It's time for lunch.",
    offline: "Photos upload when back online",
    status: "in-progress",
  },
  {
    id: "home",
    name: "Guide home",
    description: "Long press for help: reassurance by the ear, live location for family. Supports supervision.",
    hears: "You're okay. I've told Ali. Please wait here or call them.",
    offline: "Reassurance works offline; location needs mobile data",
    status: "in-progress",
  },
  {
    id: "scenes",
    name: "Scenes, objects and text",
    description: "A double press reads text or names objects nearby. Not for reading medicine doses.",
    hears: "The label says: milk, one litre.",
    offline: "Text and objects work offline",
    status: "in-progress",
  },
  {
    id: "zone",
    name: "Safe zone alerts",
    description: "Family sets a safe zone around home and gets an alert with the location if it's left.",
    hears: "Please stop and wait here.",
    offline: "Detection works offline; alerts need mobile data",
    status: "in-progress",
  },
];
