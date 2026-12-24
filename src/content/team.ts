// Team and supervisors. Photos: put the original in "Assets/team photos/<Full Name>.<ext>", measure its face with
// scripts/measure-faces.py, then run `npm run images:team` (writes src/assets/team/<slug>-320|640.avif|webp).

export type Member = {
  name: string;
  title: "Founder" | "Co-founder";
  linkedin: string;
};

export const TEAM_INTRO = {
  title: "Meet the team!",
  /** Shown instead of the lanyard instruction where the badges can't move (prerendered page, no JavaScript). */
  lead: "The four founders and their two supervisors.",
  supervisorsHeading: "Supervised by",
};

/** Printing on the lanyard badges, and the instruction shown under the title once the rail is live
 *  (docs/REDESIGN_PLAN.md §5, "Team"). flip/back are read to screen readers for the badge in focus. */
export const LANYARD = {
  org: "UMT Iqbal Campus, Sialkot",
  studentBack: ["BS Software Engineering", "UMT Iqbal Campus, Sialkot"],
  supervisorBack: ["Final year project supervision", "UMT Iqbal Campus, Sialkot"],
  labels: {
    group: "The team, as badges on a lanyard rail",
    caption: "Point at a badge to meet someone. Click or press Enter to flip it, or pull it down by its cord.",
    flip: "Click or press Enter to flip the badge",
    back: "Click again or press Esc to turn it back",
    show: "Show",
  },
};

export const TEAM: Member[] = [
  { name: "Muizz Usman", title: "Founder", linkedin: "https://www.linkedin.com/in/muizzusman/" },
  { name: "Reyan Shehzad", title: "Co-founder", linkedin: "https://www.linkedin.com/in/reyan-shehzad-556237383/" },
  { name: "Daniyal Shams", title: "Co-founder", linkedin: "https://www.linkedin.com/in/mdaniyalshamas/" },
  { name: "Tahir Tayyab", title: "Co-founder", linkedin: "https://www.linkedin.com/in/tahir-tayyab/" },
];

export const SUPERVISORS = [
  { name: "Muhammad Junaid", role: "Supervisor", linkedin: "https://www.linkedin.com/in/muhammad-junaid-a75a849a/" },
  {
    name: "Maryum Faqir Hussain",
    role: "Co-supervisor",
    linkedin: "https://www.linkedin.com/in/maryum-hussain-975557456/",
  },
] as const;

export const slugify = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
