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

/** Icon names map to lucide icons in src/components/ui/mega-menu.tsx. */
export type NavIcon = "steps" | "orbit" | "shield" | "people" | "video" | "map" | "team" | "phone";

export type NavItem = { label: string; description: string; id: string; icon: NavIcon };
export type NavGroup = { label: string; items: NavItem[] };

/** Mega-menu groups (docs/REDESIGN_PLAN.md §5). Descriptions are one short line each. */
export const NAV_GROUPS: NavGroup[] = [
  {
    label: "Product",
    items: [
      {
        label: "How it works",
        description: "Glasses, phone and family, step by step",
        id: SECTION_IDS.how,
        icon: "steps",
      },
      {
        label: "Six features",
        description: "What the glasses help with each day",
        id: SECTION_IDS.features,
        icon: "orbit",
      },
      {
        label: "Privacy and safety",
        description: "Where data stays and what we never claim",
        id: SECTION_IDS.privacy,
        icon: "shield",
      },
    ],
  },
  {
    label: "Project",
    items: [
      {
        label: "The problem",
        description: "What dementia changes for a family",
        id: SECTION_IDS.problem,
        icon: "people",
      },
      { label: "Why I.R.I.S.", description: "Why we are building it", id: SECTION_IDS.why, icon: "video" },
      { label: "Roadmap", description: "From software to wearable glasses", id: SECTION_IDS.roadmap, icon: "map" },
      {
        label: "Team",
        description: "The students and supervisors behind it",
        id: SECTION_IDS.team,
        icon: "team",
      },
    ],
  },
];

/** Plain (non-dropdown) nav links. */
export const NAV_DIRECT: NavItem[] = [
  {
    label: "Android app",
    description: "Arrives with the Phase 1 release",
    id: SECTION_IDS.app,
    icon: "phone",
  },
];

export const CTA = {
  contact: { label: "Get in touch", id: SECTION_IDS.contact },
  waitlist: { label: "Join the waitlist", id: SECTION_IDS.app },
} as const;
