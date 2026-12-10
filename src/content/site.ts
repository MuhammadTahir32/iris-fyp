// Site-wide copy and navigation. Edit text here, not in components.

export const SITE = {
  name: "I.R.I.S.",
  fullName: "Identity Recognition & Interactive System",
  place: "UMT Iqbal Campus, Sialkot",
  disclaimer: "Assistive prototype, not a medical device.",
  copyright: "Team I.R.I.S.",
} as const;

/** Section ids, in page order. Components and nav both use these. */
export const SECTION_IDS = {
  hero: "top",
  problem: "problem",
  how: "how-it-works",
  features: "features",
  privacy: "privacy",
  why: "why-iris",
  roadmap: "roadmap",
  team: "team",
  app: "android-app",
  contact: "contact",
} as const;

export const NAV_LINKS = [
  { label: "How it works", id: SECTION_IDS.how },
  { label: "Features", id: SECTION_IDS.features },
  { label: "Privacy", id: SECTION_IDS.privacy },
  { label: "Roadmap", id: SECTION_IDS.roadmap },
  { label: "Team", id: SECTION_IDS.team },
] as const;

export const CTA = {
  contact: { label: "Get in touch", id: SECTION_IDS.contact },
  waitlist: { label: "Join the waitlist", id: SECTION_IDS.app },
} as const;
