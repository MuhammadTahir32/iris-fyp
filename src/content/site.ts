// Site-wide copy and navigation. Edit text here, not in components.

export const SITE = {
  name: "I.R.I.S.",
  fullName: "Identity Recognition & Interactive System",
  place: "UMT Iqbal Campus, Sialkot",
  disclaimer: "Assistive prototype, not a medical device.",
  copyright: "Team I.R.I.S.",
  repo: "https://github.com/MuhammadTahir32/iris-fyp",
  linktree: "https://linktr.ee/allaboutiris",
  university: "https://skt.umt.edu.pk/",
} as const;

/** The hero's headline and line (docs/REDESIGN_PLAN.md §5, "Site voice"). */
export const HERO = {
  title: "Smart glasses that put a name to familiar faces.",
  lead: "For people living with dementia. One press, and the glasses say who's in front of them, right by the ear. Built by four students in Sialkot.",
} as const;

/** The footer (revised 2026-12-14): one line under the logo and three outbound links. The Linktree holds every
 *  other I.R.I.S. account, so the footer needs no row of social icons; each person's LinkedIn is on their badge. */
export const FOOTER = {
  tagline: "Made in Sialkot, for families everywhere.",
  links: [
    { label: "Find us everywhere", href: SITE.linktree },
    { label: "GitHub", href: SITE.repo },
    { label: "UMT Sialkot", href: SITE.university },
  ],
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

/** Icon names map to lucide icons in src/components/Nav.tsx. */
export type NavIcon = "home" | "people" | "steps" | "orbit" | "shield" | "chat" | "map" | "team" | "app" | "send";

/**
 * The floating pill navbar (docs/REDESIGN_PLAN.md §5, "Navbar", revised 2026-12-13): every section one tap away,
 * no dropdowns, no logo. `phone: false` items are hidden below 768px, where the pill shows icons only.
 * `cta` is the teal call to action (labelled on wide screens).
 */
export type NavItem = { label: string; id: string; icon: NavIcon; phone: boolean; cta?: boolean };

export const NAV_ITEMS: NavItem[] = [
  { label: "Home", id: SECTION_IDS.hero, icon: "home", phone: false },
  { label: "The problem", id: SECTION_IDS.problem, icon: "people", phone: false },
  { label: "How it works", id: SECTION_IDS.how, icon: "steps", phone: true },
  { label: "Features", id: SECTION_IDS.features, icon: "orbit", phone: true },
  { label: "Privacy", id: SECTION_IDS.privacy, icon: "shield", phone: true },
  { label: "Why I.R.I.S.", id: SECTION_IDS.why, icon: "chat", phone: false },
  { label: "Roadmap", id: SECTION_IDS.roadmap, icon: "map", phone: true },
  { label: "Team", id: SECTION_IDS.team, icon: "team", phone: true },
  { label: "App", id: SECTION_IDS.app, icon: "app", phone: false },
  { label: "Get in touch", id: SECTION_IDS.contact, icon: "send", phone: true, cta: true },
];

export const CTA = {
  contact: { label: "Get in touch", id: SECTION_IDS.contact },
  waitlist: { label: "Join the waitlist", id: SECTION_IDS.app },
} as const;
