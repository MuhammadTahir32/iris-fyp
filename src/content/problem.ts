// Problem section copy and statistics.
// TEAM: verify every figure against its source before launch (design file §3.1: any statistic needs a source the team has checked).

export const PROBLEM = {
  /** Read by screen readers and used by the nav; the section shows the figures, not a visible title. */
  title: "Dementia changes a family's whole day",
};

export const SOURCE = {
  label: "World Health Organization, Dementia fact sheet, 26 October 2026",
  url: "https://www.who.int/news-room/fact-sheets/detail/dementia",
};

// value is the full figure as written; prefix/count/suffix split it so the number can count up on screen.
export const STATS = [
  {
    value: "57 million",
    prefix: "",
    count: 57,
    suffix: " million",
    text: "people were living with dementia worldwide in 2021.",
  },
  {
    value: "Over 60%",
    prefix: "Over ",
    count: 60,
    suffix: "%",
    text: "of them live in low- and middle-income countries, including Pakistan.",
  },
  {
    value: "5 hours a day",
    prefix: "",
    count: 5,
    suffix: " hours a day",
    text: "of care and supervision, on average, from family members and close friends.",
  },
] as const;
