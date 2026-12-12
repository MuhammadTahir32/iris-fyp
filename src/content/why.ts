// Why I.R.I.S. (docs/REDESIGN_PLAN.md §5): the section is now the why_iris video alone, no visible text.
// The earlier aims, "What we will measure" and "Related work" copy is in git history (before R7).
// TEAM: update `video` if the clip changes; it is what screen readers announce for the video.

export const WHY = {
  title: "Why I.R.I.S.",
  video: "Video: a chat on a laptop answers “Why I.R.I.S.?”",
  /** What the clip shows, for screen readers (it has no sound). Keep in step with the video. */
  transcript: [
    "A short looping clip with no sound. On a laptop, a message asks “Why I.R.I.S.?”",
    "The replies: Low cost. Works without internet. English and Urdu. A full caregiver workflow.",
    "The answer: “No way!”",
  ],
  play: "Play video",
  pause: "Pause video",
} as const;
