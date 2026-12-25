# I.R.I.S. website — redesign plan

Status: **agreed with the team on 2026-12-12** after a seven-round question session on `prompt_to_use.md`.
**R0–R12 done on 2026-12-13**; the audit is in [`REDESIGN_AUDIT.md`](REDESIGN_AUDIT.md).
Builds on [`PLAN.md`](PLAN.md); where they differ, this file wins. Visual rules still come from
[`finalized_iris_design.md`](finalized_iris_design.md), except the approved exceptions in §3.

---

## 1. How it ships

- All work happens on the branch **`redesign`**. One area per push (§6 order). Every push passes
  `npm run check` (types, lint, format, design rules, accessibility) first.
- **Changed 2026-12-12:** Cloudflare rejected builds of non-production branches, so the team made `redesign`
  the production branch. **Each push now goes straight to the live site.** `main` keeps the pre-redesign
  version and is merged up to date with `redesign` when the redesign is approved.
- The repo will be made public by the team when they choose (the footer's GitHub link was removed 2026-12-14). Note: it contains the team's
  original photos and the public build settings in `.env.production` (no secrets).

## 2. The layout bug, and the new layout system

**Cause.** Every section, the nav and the footer sit in a fixed `max-w-6xl` column (1152 px) with fixed 48 px
gutters, and headings use fixed px sizes. Windows display scaling changes the browser width in CSS px:
at 125 % a 1920 px screen is 1536 CSS px wide (the column nearly fills it, so it looks right); at 100 % it is
1920 CSS px wide, so the same column leaves ~384 px empty on each side and the type looks small.

**Fix (decided).**
- **Fully fluid width, no cap**: content spans the window minus gutters on every screen. Gutters scale
  smoothly with the viewport: 16 px on phones → 48 px on laptops → 96 px on large monitors
  (`clamp()` between `space-16` and `space-96`). One `Container` used by every section, the nav and the footer.
- Long text blocks keep a readable measure (~70 characters) inside the fluid container; only grids, media,
  the crowd, the orbit and the lanyard rail use the full width.
- **Fluid type**: display and heading styles scale smoothly from the design file's mobile size → desktop size,
  then slightly beyond on very large screens (≥ 1920 px). Body text stays 16–18 px.
- **Every section is at least one screen tall** (`min-height: 100svh`, so phone address bars never cut it off),
  growing when its content needs more room.

## 3. Approved design-system exceptions

Tokens, fonts (Inter Tight / Inter), colours, radii and the copy rules stay as in the design file. Only these
effects, each asked for by name in the brief, are allowed as documented exceptions:

| Exception | Where | Banned pattern it relaxes |
| --- | --- | --- |
| The team's looping eye video as the hero background (its own colours, mist and code glyphs; its edges fade into the page inside the video file) | Hero only (`Hero.tsx`), replaced the gate and 3D eye on 2026-12-13 | #11 blurry glows, tokens-only colours |
| The hero video keeps playing under reduced motion and has no pause control (it stops only while off screen or in a hidden tab) | Hero only, approved by Muizz 2026-12-13 | "every effect has a reduced-motion version", WCAG 2.2.2 pause control |
| Scroll-driven figure changes (pinned section) | Problem page only | #19 scroll reveals |
| Step numbers 1-2-3 | How it works (real order) | #9 (allowed: order matters) |
| Phase numbers, pins, slight tilt, animated dashed path | Roadmap only | #9, motion rules |
| Physics-driven lanyard swing | Team only | motion "nothing bounces" (springs are damped, reduced-motion = still) |
| Alert orange as a panel fill (`alert` background, `on-alert` text, icon and bullets), revised from an outline by Muizz 2026-12-13 | "Where we draw the line" (what it will not claim) only | `alert` is functional-only |
| Alert orange as the supervisors' badge colour (strap, band, role line, LinkedIn link), so they read apart from the founders' teal badges | Team lanyards only (`team-lanyard.tsx`), approved by Muizz 2026-12-13 | `alert` is functional-only |
| Photo-real laptop scene (its own colours, iMessage bubbles, glow, depth-of-field mask, mist, vignette, message pop) | Why I.R.I.S. only (`why-scene.css` / `.tsx`), added 2026-12-13 | tokens-only colours, #11 glows, gradients, "nothing bounces" |
| Six feature hues (teal, violet, amber, sky, rose, green), glow on the lit card, slanted card stacks | Six features only (`feature-cards.css`), added 2026-12-13 | teal-only palette, #11 glows |
| Footer light: teal pixel light (a soft band along the bottom edge that drifts with the cursor, the waitlist button filling with light, a tiny light full stop after joining), drawn on canvas from the tokens; the footer is a dark scene in both themes | Footer only (`footer-waitlist.tsx`, `Footer.tsx`), approved by Muizz 2026-12-14 | #11 glows, motion rules |
| The waitlist box shakes once on a badly typed email (never under reduced motion; the reason is always in words too) | Footer waitlist only, approved by Muizz 2026-12-14 | "nothing shakes" |
| Sending spinner (12 ticks, endless while sending) and the email scrambling into the confirmation | Footer waitlist only (`footer-waitlist.tsx`, `footer-light.css`), approved by Muizz 2026-12-14 | motion rules |

Still dropped from the references: purple/blue/rainbow themes, gradients on text or fills, Comic Sans,
"energy %" bars, made-up numbers, emoji, arrows on buttons. Every effect has a reduced-motion version, except the
hero video (approved above).

## 4. Engineering decisions

- **Component folder:** reference components are adapted (not copied) into `src/components/ui/`, the shadcn
  convention, with a `cn()` helper (`clsx`; tailwind-merge left out to protect the JS budget). No shadcn CLI: its theme would bring a second
  colour system; our Tailwind theme already maps to the I.R.I.S. tokens only.
- **Libraries:** `clsx`. `framer-motion` → the `motion` package we already use (same API).
  `react-icons` → `lucide-react` plus an inline LinkedIn mark. `three` and GSAP were removed with the hero gate
  and 3D eye on 2026-12-13.
- **Assets:** Open Peeps (CC0) figures self-hosted from our own site, optimised SVGs (download needs the team's OK).
  `why_iris.mp4`: audio removed, re-encoded to WebM (VP9) + MP4 (H.264), ~1 MB, with a poster frame.
  Hero video (`npm run video:hero`): a wide cut for laptops (1.4 MB WebM) and a 5:4 band for phones and tablets
  (0.7 MB WebM), each with an H.264 copy; the browser downloads one.
- **Performance budget:** first download stays ≤ 120 KB JS gzipped.
  Lighthouse targets unchanged (a11y / best practices / SEO ≥ 95, performance ≥ 90 as a warning).

## 5. Page, section by section (in page order)

### Site voice (agreed with Muizz 2026-12-13)
The team's voice from the design file (§3: bold, techy, a little playful), sharpened. All copy lives in
`src/content/`; edit it there.
- Short, plain sentences that talk to the reader ("your data", "Meet the team!"). Section titles say something;
  the nav keeps short labels (Privacy, Roadmap, Team) and still points at the same sections.
- No intro paragraphs that only explain why a section exists; the visuals, cards and badges carry it. An
  instruction appears once, where it is needed. Each message is said once on the page.
- Written first for investors and incubators: what is built, what is next, where help fits.
- Subtle Gen Z touches in the team's own spots only ("pinged", "snaps the plate", "the moment it drops",
  "we're all ears"). Never in what the glasses say to the wearer, and the wearer is never the joke.
- A few exclamation marks where they fit: "Meet the team!" and the two contact replies. Everything else ends
  in a full stop.
- Claims stay aims, and the caveats stay intact (design file §3.1).

### Navbar (pill, revised 2026-12-13)
- ~~Mega-menu with Product / Project dropdowns and the logo~~ replaced, at the team's request, by a floating pill
  adapted from a bottom-nav bar: centred near the **top** of every screen, **no logo, no dropdowns**, every
  section one tap away: Home, The problem, How it works, Features, Privacy, Why I.R.I.S., Roadmap, Team,
  then, after a divider, Get in touch and the theme toggle. (An "App" item lived here for part
  of 2026-12-14, while the app had its own section; the waitlist is now in the footer, which isn't in the nav.)
- The section you're reading is highlighted (scroll position); from 768 px its name widens out beside the icon.
  A highlight means only that. **Since 2026-12-15 (issue #1):** "Get in touch" was a teal pill in the list and
  read as "selected", so it moved after the divider as a dark (`ink`) button with its name from 768 px (icon
  only on phones), not highlighted when you reach the section. The pill lost its border (it read as a teal
  outline): it stands out by `shadow-md`, and in dark mode by `surface-200` against the page. Phones: five
  sections (How it works, Features, Privacy, Roadmap, Team) as icons, then Get in touch and the toggle.
- Dark tokens while over the hero; always visible.
- Real links (`aria-current="location"` on the active one), names always in the accessibility tree.

### Hero
- **Replaced 2026-12-13, at Muizz's request:** the gate and the 3D eye are gone. The page opens straight onto
  the hero, which is always dark and has the team's looping eye video as its background (12 s, no sound): an
  eye opens, the I.R.I.S. glasses build up from code glyphs, the eye blinks, the glasses dissolve, the eye closes.
  - Laptops and up: the text on the left, the video on the right, sized to the screen and shifted so the eye
    stays clear of the text (the glasses' camera stays in view). Its edges fade into the page inside the file.
  - Phones and tablets: a 5:4 crop around the eye across the top (shorter on phones, so the headline, line and
    both buttons still fit the first screen), its bottom fading into the page, with the text below.
  - The headline, line and buttons rise in once on load (CSS, so it also works without JavaScript).
  - The video plays for everyone, reduced motion included, with no pause control (approved, §3). It stops
    while the hero is off screen or the tab is hidden. Muted, inline and looping, so it plays without JavaScript.
- **Copy revised 2026-12-13:** "Smart glasses that put a name to familiar faces.", with the line naming who it is
  for, the one press, the speaker by the ear and the four students in Sialkot.
- Before (R2): **every visit:** darkness, very faint teal code rain, and a button whose label types itself out
  ("hey IRIS!") with a blinking cursor. A "Skip intro" link opens it instantly; Enter/Space work.
- Click → the eye opens (lids part, GSAP timeline ~1.2 s) and reveals the hero text (current headline,
  subline and buttons) over it. The **Three.js eye is the background of the whole hero**: a stylised glossy
  eyeball with a teal fibrous iris, dark pupil, rim light and soft mist.
- Pupil follows the cursor; on touch devices it follows the finger while touching, otherwise drifts slowly.
- Always dark (dark tokens) regardless of the site theme. Reduced motion: no rain, eye shown open and still.
- SEO/no-JS: the prerendered hero text stays in the HTML; the gate is a layer on top.

### The problem: "Dementia changes a family's whole day"
- Lower half: the crowd animation from the reference (Open Peeps walking both ways, depth fade, bobbing),
  minus the email beams. **Recognition moments**: every few seconds one person gets a teal ring and a caption
  bubble in the product voice (e.g. "This is Sara, your daughter.").
- Upper half: the three WHO figures, **pinned for ~3 screens of scrolling, one figure per step**
  (count-up + fade, 1/3 progress indicator), with the WHO source link. Copy and figures unchanged.
- **Revised 2026-12-13:** no visible title or intro paragraphs (the title stays for screen readers and the
  nav). The figure, its line and the source are one big centred block; about 0.43 of a screen per figure
  (was ~0.67). The crowd is one row at full size and opacity, bodies running past the bottom edge. Only two
  people are recognised, in turn: Reyan (peep-13, "Reyan, your grandson") and Ayesha (peep-14, "Ayesha, your
  granddaughter"). While one is fully on screen a teal pill follows above their head and everyone else fades
  to 40 %; the next sets off only after the previous has left. No ring, no bubble.

### How it works
- Three cards joined by a line with numbered circles 1-2-3 (real order): the glasses → the wearer's phone →
  caregivers' phones. Each card: icon, title, description, three benefits (current points). Gentle lift on hover.
- **Copy revised 2026-12-13:** titled "From one press to the family's phones", with no intro (the hero and the
  cards already say it); shorter card text and offline note.

### Six things it helps with (orbit)
- The same Three.js eye, smaller, at the centre, turning to look at the selected feature. Six features orbit it
  (auto-rotate, pauses on interaction). Click/Enter on a feature centres it and opens a detail card with:
  status label, description, "What the wearer hears", offline note, and connected features (jump links).
  No energy bars. Keyboard: Tab/arrow through features; a plain list fallback for reduced motion and screen readers.
- **Revised 2026-12-13:** the orbit and its small eye are replaced, at the team's request, by the brief's display
  cards: the six features only (no visible title or intro), stacked diagonally and centred, slanted and greyed at
  rest. One at a time rises, straightens, comes to the front in full colour and lights up in its own hue, showing
  everything: name, status, description, what the wearer hears, offline note. They take turns every 4.5 s while
  on screen; hover, keyboard focus or tap takes over for 10 s. Reduced motion: no turns, instant changes.
- **Revised again 2026-12-13:** two stacks of three (features 1-3 left, 4-6 right; one above the other on
  phones), same direction and slant. Cards keep their slant and place: the lit one only lifts ~24 px and lights
  up. Each card behind shows name, status and the whole description, up to three lines on narrow cards (the step is measured in the browser);
  the quote shows on the front card and as the start of a lifted one; the offline note is for screen readers.
- **Copy revised 2026-12-13:** each description is about 90 characters, so it shows whole on the cards (two
  lines from 1024 px, three on phones and tablets),
  keeping its caveat (acknowledgement only, not for medicine doses, supports supervision).
- **Title and shape, 2026-12-13 (Muizz):** a visible title, "Six jobs, one button" (every feature runs off the
  One Button; the safe zone needs no press), no lead. Cards are near-square (`radius-2`; a cassette cut-corner
  version was tried and rolled back), with the icon chip and quote to match. The colour strip sits inside the
  1px border so it no longer pokes past the corners. The glow fades in (600 ms, eased out, 100 ms after the
  lift) from the same shadows in transparent, and fades out in 400 ms, eased in.

### Privacy and safety
- **Copy revised 2026-12-13:** titled "How I.R.I.S. treats your data", with no intro and no second heading; the
  panel is "Where we draw the line". The nav's "Privacy" still lands here.
- The four privacy points as cards in a 2×2 grid (same composition as now). The "What it will not claim" panel:
  light surface, 1 px alert-orange border, orange shield icon and bullets, ink text. Since 2026-12-13 it is filled
  with `alert` like the teal-tint cards beside it, with `on-alert` text, icon, bullets and dividers.

### Why I.R.I.S. (video, then laptop scene)
- The whole section is replaced by `why_iris`: muted, looping, autoplaying only while on screen, no text,
  filling the section (cropped on portrait phones, laptop kept centred). Reduced motion: poster + play button.
- **Changed 2026-12-13:** the video is replaced by the team's `iris_mac.html` scene (a photo with a live chat on
  the laptop screen, looping every 10 s), filling the same frame. Pause button kept; reduced motion starts it
  paused on the finished chat. The video files, encode script, ffmpeg-static and the range Worker are removed.
- The old "What we will measure" and "Related work" blocks are removed (their copy stays in git history).

### Roadmap (pinned notes)
- Four phase notes with pins, slight alternating tilt, joined by an animated dashed path; phase numbers in
  Inter Tight. In-progress notes on a teal tint, planned notes on a plain surface, each with its status label.
  Stacks vertically on phones.
- **Copy revised 2026-12-13:** titled "Where we're headed", a one-line lead that ends on the ask, and shorter
  phase notes.

### Team (lanyards)
- The lanyard rail from the reference: six badges hang equally. Muizz Usman (Founder), Reyan Shehzad, Daniyal
  Shams, Tahir Tayyab (Co-founders), Muhammad Junaid (Supervisor), Maryum Faqir Hussain (Co-supervisor).
- Front: photo, name, role, "UMT Iqbal Campus, Sialkot". All six photos share one framing (same eye line and face
  size, from `Assets/team photos/faces.json`; Muizz keeps his earlier automatic crop by choice); the silhouette
  shows only if a photo is missing. The supervisors' badges are alert orange (strap, band, role, LinkedIn; §3),
  the founders' teal. Both supervisors' backs carry their LinkedIn link, like the founders'.
  Back: role, "BS Software Engineering, UMT Sialkot", LinkedIn link (where available). No invented bios.
- Drag, pull, flip, keyboard support and reduced motion as in the reference; carousel on phones.
- **Copy revised 2026-12-13:** titled "Meet the team!", with the lanyard instruction as the line under it. The
  line under the badges and the programme line are gone; screen readers still hear who is in focus and how to
  flip the badge. Without JavaScript the line reads "The four founders and their two supervisors."
- **Loading (2026-12-25):** the lanyards load quietly once the page has loaded. Someone who gets there first sees
  the title, the instruction and an empty space of the lanyards' exact height, never the plain grid. The grid shows
  only without JavaScript or when the lanyards can't load. `npm run test:a11y` checks all of this.

### Android app (folded into the footer, 2026-12-14)
- Had its own section for a day (first around the brief's integration hero with drifting emoji rows, then a
  plain two-column layout). At Muizz's request its waitlist moved into the footer redesign (below), and the
  section, its `#android-app` anchor and its nav item went. The hero's "Join the waitlist" now lands on
  `#waitlist` in the footer.

### Get in touch (redesigned 2026-12-14 around Muizz's two-panel screenshot)
- **One card, two even panels** (`src/sections/Contact.tsx`): a `surface-200` card with 4 px corners, a 1 px border
  and the screenshot's crosshair marks on its four corners; both panels use the same padding (24 px, 40 px from
  768 px). Stacked on phones and tablets, side by side in equal halves from 1024 px, where the card is at least
  600 px tall (the first question's height) so it never changes height or moves between questions. The section
  centres the card on the screen. A 1 px rule still marks where the section begins.
- **Left:** "Let's build this together", the lead "Back us, run a pilot, or tell us what caring for someone taught
  you.", then what happens next in three numbered steps (Answer five quick questions / Check it, then send / We
  reply by email), and at the panel's foot, under a rule, two ways to reach us: Email
  (manageprojectiris@gmail.com, given by Muizz) and "Everywhere else" (the Linktree). No phone or street address.
  (A "viewfinder" that built the glasses' whisper from the answers was tried the same day and removed at Muizz's
  request: too busy.)
- **Right:** the question flow as before, one question at a time (kept by choice: one thing to think about at a
  time): **"What brings you here?"** (Investor / Incubator or accelerator / University or research / Press /
  Family member or caregiver / Something else) → name → organisation (optional, Skip) → email → message →
  summary with Change links → Send. The privacy line and buttons follow each question rather than sitting at
  the card's bottom. The message prompt now fits who's writing (e.g. investors: "What would help
  you decide: a demo, the deck, or where we are on the roadmap?"; families: "Tell us about the person you care
  for, as much or as little as you like."). Same Supabase function, Turnstile and spam checks; replies "Message
  sent!" with "Start again".
- History: merged with the Android app section until 2026-12-14 (the waitlist is now in the footer); titled
  "Let's build this together" since 2026-12-13 (the nav and hero buttons stay "Get in touch").

### Footer
- **Redesigned 2026-12-14 around the brief's 21st.dev "ember footer CTA" (Muizz):** a dark scene in both
  themes (`data-theme="dark"` on the footer scopes the dark token values, as the design file allows for night
  scenes), flat, no gradient. The brief's violet fire and orange fire button became **teal light** (purple is
  banned, orange is functional only, and fire next to dementia care reads as alarm).
- **Top, the waitlist** (`#waitlist`, `src/components/ui/footer-waitlist.tsx`, copy in `src/content/waitlist.ts`):
  overline "ANDROID APP" with the Planned badge, **"Join the waitlist."** (`display-lg`), the lead "Runs on the wearer's phone and every caregiver's, as a signed APK with Phase 1.",
  then "Your email" over one box holding the field and a "Join" button, and the privacy line centred under it ("Only for app and pilot updates. Ask any time
  and we'll delete it."). Same Supabase
  function, Turnstile and honeypot as before; without JavaScript the button stays off (an email must never land
  in the URL) and a note points to the Linktree.
- **Effects** (exceptions in §3): the button fills with light from the bottom when the box comes into view, leans
  toward the cursor on hover and flares on press; a bad email shakes the box once (the reason is also given in
  words); while sending, the button narrows to a square with a 12-tick spinner; once in, the typed email
  scrambles into "You're on the list." whose full stop is a tiny flicker of light, with "We'll email you when the
  app, or a family pilot, is ready." and "Add another email" under it. Soft pixel light (plus-lighter) rises from the footer's bottom edge through about 60 % of its height,
  cooling slowly and fading row by row in its top third, so it ends in nothing rather than an edge, and drifts with
  the cursor. (The first version was a 180 px strip whose top edge, with two rules crossing it, read as a second
  footer.) Every colour is read from
  the tokens at run time. Under reduced motion: a plain teal button, one still frame of the band, the
  confirmation whole, no shake. Screen readers hear the confirmation once, in full; the scramble is hidden.
- **Then two rows, separated by space alone (no rules):** the logo with "Made in Sialkot, for families
  everywhere." beside it and two plain text links on the right ("Find us everywhere" for the I.R.I.S. Linktree,
  linktr.ee/allaboutiris; UMT Sialkot; the GitHub link was removed 2026-12-14 at Muizz's request); then the standard line "Assistive prototype, not a medical
  device." and "© 2026" (the logo already says whose). Stacked on phones. No section link columns, no LinkedIn
  buttons (each person's LinkedIn is on the back of their team badge).
## 6. Order of work (one push each, on `redesign`)

| # | Area |
| --- | --- |
| R0 | Branch, this plan, layout system (fluid container + gutters, fluid type, 100svh sections), `components/ui` + `cn` |
| R1 | Navbar mega-menu |
| R2 | Hero gate + Three.js eye (replaced 2026-12-13 by the looping eye video) |
| R3 | Problem: crowd + pinned scroll figures (Open Peeps self-hosted) |
| R4 | How it works |
| R5 | Six features orbit |
| R6 | Privacy cards + orange panel |
| R7 | Why I.R.I.S. video |
| R8 | Roadmap pinned notes |
| R9 | Team lanyards |
| R10 | Android app + question-flow contact |
| R11 | Footer |
| R12 | Full audit: design-lint rules updated for the exceptions, axe, Lighthouse, check at 100 / 125 / 150 % scaling; team review; merge to `main` |

## 7. Open items

- Make the GitHub repo public before a GitHub link goes back on the site.
- OK to download the Open Peeps figures (CC0) for self-hosting.
- WHO figures and feature statuses still to be verified by the team (from the first launch).
