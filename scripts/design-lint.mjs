// Checks the site against the hard rules in docs/finalized_iris_design.md that a machine can check.
// Run: npm run lint:design   (also runs in CI). Exits 1 on any violation.
//
//  - No raw hex colours outside the token file and the few places CSS variables can't reach (§6.3, §6.7)
//  - No Tailwind colour classes that aren't design tokens (§13)
//  - No banned words in shipped copy: patient/sufferer/victim (§3), quiet/calm/seamless/effortless/real (§1A #8, #16),
//    first/only/revolutionary claims (§3.1)
//  - No emoji (§3), no decorative arrows (§1A #1), no dot separators (§1A #2)
//  - The standard footer line is present (§3.1)
//  - display-xl used once (§7.1)
//  - The redesign's approved exceptions stay where they were approved (docs/REDESIGN_PLAN.md §3): alert orange
//    only in errors, the status badge, the "Where we draw the line" (will not claim) panel and the supervisors' lanyard badges;
//    tilted notes only in the roadmap; emoji artwork and the endless emoji drift only in the app section. Never: gradients, blur, or ping/pulse/bounce animations (§1A).
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const errors = [];
const fail = (file, line, msg) => errors.push(`${file}:${line}  ${msg}`);

async function walk(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(p)));
    else out.push(p.replaceAll("\\", "/"));
  }
  return out;
}

const files = (await walk("src")).filter((f) => /\.(tsx?|css)$/.test(f));

// Files allowed to hold raw hex: the tokens themselves, and the <meta theme-color> values (can't read CSS vars).
const HEX_ALLOW = new Set([
  "src/styles/tokens.css",
  "src/lib/theme.ts",
  "src/styles/why-scene.css",
  "src/styles/feature-cards.css", // the six feature hues: approved exception, this section only (plan §3)
]);
// The "Why I.R.I.S." laptop scene imitates a filmed shot and keeps its own look (photo-real colours, glow,
// depth-of-field mask, mist, vignette): approved exception, these two files only (docs/REDESIGN_PLAN.md §3).
const WHY_SCENE = new Set(["src/styles/why-scene.css", "src/components/ui/why-scene.tsx"]);
const HEX = /#[0-9a-fA-F]{3,8}\b/;

// Tailwind colour utilities must use token names (the theme removes every other colour anyway; this catches typos).
const TOKENS = [
  "surface-100",
  "surface-200",
  "ink",
  "ink-muted",
  "accent",
  "on-accent",
  "border",
  "focus-ring",
  "alert",
  "on-alert",
  "white",
  "transparent",
  "current",
  "inherit",
];
const COLOUR_CLASS =
  /\b(?:bg|text|border|outline|ring|fill|stroke|decoration|divide|placeholder)-([a-z]+(?:-[a-z0-9]+)*)\b/g;
const NOT_COLOURS =
  /^(?:\d|color\b|(?:x|y|t|r|b|l|s|e|collapse|separate|solid|dashed|none|left|right|center|start|end|justify|wrap|nowrap|balance|pretty|ellipsis|clip|base|sm|md|lg|xl|xs|hidden|offset|inset|auto|fixed|local|scroll|cover|contain|no|repeat|top|bottom)(?:-|$))/;

// Shipped copy lives in src/content and in JSX text. Word list from the design file.
const BANNED = [
  [/\bpatients?\b/i, "“patient” (say “the wearer” or “a person living with dementia”)"],
  [/\bsufferers?\b|\bvictims?\b/i, "“sufferer/victim”"],
  [/\bquiet(ly)?\b|\bcalm(ly)?\b|\bseamless(ly)?\b|\beffortless(ly)?\b/i, "adjective the design bans (§1A #8)"],
  [/\breal\b(?![-\s]time)/i, "“real” (§1A #16)"],
  [/\brevolutionary\b|\bthe first\b(?! team)|\bthe only\b/i, "a first/only/revolutionary claim (§3.1)"],
];
const EMOJI = /(?![©®™])\p{Extended_Pictographic}/u; // © ® ™ are pictographic in Unicode but fine
const ARROWS = /[→↗↘⇢➜➔›»]/;
const DOT_SEP = /\s[·•]\s/;

// Approved exceptions, each limited to the files it was approved for (docs/REDESIGN_PLAN.md §3).
const ONLY_IN = [
  [
    /\b(?:bg|text|border|ring|fill|stroke|outline)-alert\b/,
    [
      "src/components/form.tsx",
      "src/components/StatusBadge.tsx",
      "src/sections/Privacy.tsx",
      "src/components/ui/team-lanyard.tsx",
    ],
    "alert orange outside errors, status, the “will not claim” panel and the supervisors' badges",
  ],
  [
    /(?:^|[\s"'`])-?rotate-(?:[1-9]|1[0-9])\b/,
    ["src/sections/Roadmap.tsx"],
    "tilted element outside the roadmap notes",
  ],
  // Approved 2026-12-14 (plan §3): emoji artwork and the endless drift, app section only.
  [/\/emoji\//, ["src/components/ui/app-hero.tsx"], "emoji artwork outside the app section"],
  [
    /\banimation:[^;]*\binfinite\b/,
    ["src/styles/app-rows.css", "src/index.css", "src/styles/why-scene.css"],
    "endless animation outside the app section's emoji rows",
  ],
];
// Never allowed (design file §1A): gradients, blur, attention-seeking loops.
const NEVER = [
  [/linear-gradient|radial-gradient|conic-gradient|\bbg-gradient-|\bfrom-[a-z]/, "gradient"],
  [/\bblur\(|\b(?:backdrop-)?blur(?:-[a-z0-9]+)?\b(?=["'`\s])/, "blur"],
  [/\banimate-(?:ping|pulse|bounce)\b/, "ping/pulse/bounce animation"],
];

let displayXl = 0;

for (const file of files) {
  const text = await readFile(file, "utf8");
  // Blank out /* ... */ comments (also multi-line JSX ones), keeping line breaks so line numbers stay right.
  const lines = text.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, " ")).split(/\r?\n/);
  const isCopy = file.startsWith("src/content/") || file.endsWith(".tsx");

  lines.forEach((raw, i) => {
    const n = i + 1;
    const line = raw.replace(/\/\/.*$/, "").replace(/\/\*.*?\*\//g, ""); // ignore comments

    if (!HEX_ALLOW.has(file) && HEX.test(line) && !/&#\d+;/.test(line))
      fail(file, n, `raw hex colour ${line.match(HEX)[0]}`);

    if (file.endsWith(".tsx")) {
      for (const m of line.matchAll(COLOUR_CLASS)) {
        const name = m[1];
        if (NOT_COLOURS.test(name)) continue;
        if (!TOKENS.includes(name)) fail(file, n, `colour class “${m[0]}” is not a design token`);
      }
      displayXl += (line.match(/\bdisplay-xl\b/g) ?? []).length;
    }

    if (/\.(tsx|css)$/.test(file)) {
      for (const [re, allowed, why] of ONLY_IN) if (re.test(line) && !allowed.includes(file)) fail(file, n, why);
      if (!WHY_SCENE.has(file))
        for (const [re, why] of NEVER) if (re.test(line)) fail(file, n, `${why} (banned by the design file)`);
    }

    if (isCopy) {
      for (const [re, why] of BANNED) if (re.test(line)) fail(file, n, `banned wording: ${why}`);
      if (EMOJI.test(line)) fail(file, n, "emoji in product copy");
      if (ARROWS.test(line)) fail(file, n, "decorative arrow glyph");
      if (DOT_SEP.test(line)) fail(file, n, "dot used as a separator");
    }
  });
}

if (displayXl !== 1) fail("src", 0, `display-xl should be used exactly once per page (found ${displayXl})`);

const site = await readFile("src/content/site.ts", "utf8");
if (!site.includes("Assistive prototype, not a medical device."))
  fail("src/content/site.ts", 0, "standard footer line missing");

if (errors.length) {
  console.error(`Design lint: ${errors.length} problem(s)\n` + errors.map((e) => `  ${e}`).join("\n"));
  process.exit(1);
}
console.log(`Design lint: ${files.length} files OK`);
