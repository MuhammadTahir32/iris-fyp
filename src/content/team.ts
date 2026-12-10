// Team and supervisors. Photos live in src/assets/team (optimised in task 6).

export type Member = {
  name: string;
  title: "Founder" | "Co-founder";
  linkedin: string;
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
