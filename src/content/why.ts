// Why I.R.I.S. (spec §14 prior work and the decided differentiation wording; §10 targets).
// Never "first", "only" or "revolutionary" (design file §3.1). Targets are labelled Target until measured.

export const WHY = {
  title: "Why I.R.I.S.",
  lead: "We are not the first team to put a camera on glasses for people living with dementia. We aim to show a low-cost, phone-based system for Pakistani households that keeps working without internet, speaks Urdu, and gives families a complete way to care, with measured results.",
  aims: [
    {
      title: "Low cost",
      text: "The wearer's phone does the processing, so the glasses stay light and simple. The prototype hardware budget is about PKR 50,000.",
    },
    {
      title: "Works without internet",
      text: "Recognition, reminders, text reading and safe-zone detection run on the phone itself.",
    },
    {
      title: "English and Urdu",
      text: "Every spoken line is available in both languages.",
    },
    {
      title: "A full caregiver workflow",
      text: "Family members enrol faces, set medicines and meals, define the safe zone, see logs and get alerts from their own phones.",
    },
  ],
  targetsHeading: "What we will measure",
  targets: [
    { value: "90% or more", text: "correct identification of enrolled people at 0.5 to 2 metres, indoors" },
    { value: "2 seconds or less", text: "from a face coming into view, or a button press, to the voice starting" },
    { value: "Within 60 seconds", text: "for a safe-zone alert to reach a caregiver when online" },
  ],
  priorHeading: "Related work we build on",
  prior: [
    {
      name: "CareYaya, MedaCareLLM (USA, 2024)",
      what: "AI smart glasses for dementia with face prompts, medication label reading and diet tracking.",
      diff: "The closest commercial comparison. We focus on offline core features, low cost, Urdu output and the caregiver workflow.",
    },
    {
      name: "Kadhim et al., Journal of Real-Time Image Processing (2023)",
      what: "Glasses with an ESP32 camera streaming to a Raspberry Pi for face recognition.",
      diff: "Same glasses-to-processor pattern. We use the phone and add caregivers, reminders and location.",
    },
    {
      name: "George et al., Alzheimer's & Dementia (2025, abstract)",
      what: "ESP32 camera glasses with on-board recognition, speech output and caregiver location.",
      diff: "We add enrolment sync, reminders, text reading and measured criteria.",
    },
  ],
} as const;
