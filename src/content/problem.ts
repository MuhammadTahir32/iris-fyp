// Problem section copy and statistics.
// TEAM: verify every figure against its source before launch (design file §3.1: any statistic needs a source the team has checked).

export const PROBLEM = {
  title: "Dementia changes a family's whole day",
  lead: "A person living with dementia can forget a grandchild's name, miss a dose of medicine, or lose the way back from the market. Family members fill the gaps with reminders, supervision, phone calls and searches of the neighbourhood.",
  body: "Most digital help expects the person to read a screen and work a phone, and that gets harder as dementia progresses. I.R.I.S. moves the help into a pair of glasses with one button and a voice, and gives the family a way to stay connected.",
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
