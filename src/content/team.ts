// Team and supervisors. Photos: put the original in "Assets/team photos/<Full Name>.<ext>",
// then run `npm run images:team` (writes src/assets/team/<slug>-320|640.avif|webp).

export type Member = {
  name: string;
  title: "Founder" | "Co-founder";
  linkedin: string;
};

export const TEAM_INTRO = {
  title: "The team",
  lead: "Four software engineering students at UMT Iqbal Campus, Sialkot, building I.R.I.S. as our final year project, with plans to take it further.",
  programme: "BS Software Engineering, University of Management and Technology (UMT), Iqbal Campus, Sialkot.",
  supervisorsHeading: "Supervised by",
};

export const TEAM: Member[] = [
  { name: "Muizz Usman", title: "Founder", linkedin: "https://www.linkedin.com/in/muizzusman/" },
  { name: "Reyan Shehzad", title: "Co-founder", linkedin: "https://www.linkedin.com/in/reyan-shehzad-556237383/" },
  { name: "Daniyal Shams", title: "Co-founder", linkedin: "https://www.linkedin.com/in/mdaniyalshamas/" },
  { name: "Tahir Tayyab", title: "Co-founder", linkedin: "https://www.linkedin.com/in/tahir-tayyab/" },
];

export const SUPERVISORS = [
  { name: "Muhammad Junaid", role: "Supervisor" },
  { name: "Maryum Faqir Hussain", role: "Co-supervisor" },
] as const;

export const slugify = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
