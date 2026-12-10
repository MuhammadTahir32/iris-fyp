# I.R.I.S. — design.md

> Source of truth: the **I.R.I.S.** Design System (Claude design system artifact, last change 2026-12-10 by Team I.R.I.S.: "Added dark theme, semantic colour tokens, mobile type sizes; renamed system and font families").
> This file is a lossless conversion of that system (brand book `README.md`, `api/tokens.md`, `tokens.css`, `tokens.json`, `manifest.json`, `design-system.json`) into one Markdown file for Claude Code. Every value, rule and line of copy below is taken from the source. Nothing has been added to the system's values; sections marked **[For Claude Code]** only re-arrange the source rules into checklists and implementation notes.

---

## 0. [For Claude Code] How to use this file

1. Read this whole file before writing any UI, copy, deck slide or printed piece for I.R.I.S.
2. Build every screen from the **semantic tokens** in §6 and §12. Never hard-code hex values in components; use `var(--token, fallback)`.
3. Drop the full `tokens.css` from §12.1 into the project (e.g. `src/styles/tokens.css`) and import it once at the app root. Keep the two font files at the paths it expects (§7.4).
4. Theme switching: `data-theme="dark"` on `<html>`. Light is the default. In the Android app, follow the system setting.
5. Before finishing any task, run the **Pre-flight checklist** in §1.
6. A value you did not read from this file is a guess. Do not invent tokens, colours, radii, shadows, font sizes or spacing steps.

### Scope

This brand book covers: **the pitch site, the pitch deck, the app's caregiver screens and anything printed.**

---

## 1. [For Claude Code] Hard rules and pre-flight checklist

Every item here is restated from the sections below. If a task conflicts with one of these, the rule wins.

**Colour**
- [ ] Only semantic tokens used (`surface-100`, `surface-200`, `ink`, `ink-muted`, `accent`, `on-accent`, `border`, `focus-ring`, `alert`, `on-alert`, `white`). No raw hex in components.
- [ ] No gradients, no second brand hue, no purple.
- [ ] Text on an `accent` fill uses `on-accent`, never `white`.
- [ ] `ink-muted` only for captions, timestamps, helper text, metadata — never paragraphs.
- [ ] `alert` is functional only (geofence exits, help state, errors, the round One Button) and always paired with a word or icon.
- [ ] Full-bleed `accent` section: at most once or twice per page, light mode only. In dark mode it becomes `surface-200` with `accent` headlines.
- [ ] Never pure black. Dark background is teal-black `#0c1d1a`.
- [ ] Status/progress uses the status table in §6.4 with a text label, no new hues.

**Type**
- [ ] Only Inter Tight (display/headings) and Inter (everything else).
- [ ] `display-xl` once per page. Heading levels not skipped for looks.
- [ ] Under 768px wide, display/heading styles swapped for their `-mobile` twins (`heading-xs` and text styles keep one size).
- [ ] `overline` always uppercase. `button` style for button text only.
- [ ] `caption` (12px) on the web only; caregiver app text ≥ 14px (`body-sm`).
- [ ] Sentence case for headings and buttons.
- [ ] "I.R.I.S." with full stops in running text.

**Shape and space**
- [ ] Spacing only from `space-` steps.
- [ ] Layout surfaces (sections, slides, images) `radius-0`; controls `radius-6`; small cards `radius-8`; large cards/modals `radius-12`; never more. Only the One Button is a round button.
- [ ] `shadow-sm` raised controls, `shadow-md` popovers/hover, `shadow-lg` modals only. Prefer a flat `surface-200` block. In dark mode raise with `surface-200` + `border` line.

**Motion & accessibility**
- [ ] ~150ms small state changes, 250ms panels/cards, 400–600ms scene transitions. Ease out on arrive, ease in on leave.
- [ ] Nothing flashes, shakes or bounces. Every animation has a reduced-motion version (cut or fade).
- [ ] Focus: solid 2px `focus-ring`, 2px offset, everywhere, both themes.
- [ ] Colour is never the only signal. Every spoken line has a caption. Everything works with sound off.
- [ ] WCAG 2 AA in both themes.

**Copy & claims**
- [ ] Never "patient" in public copy (except the screen name "Manage Patient"), never "sufferer", never "victim".
- [ ] No emoji in product copy, captions or the deck (one in a social post is fine). No emoji as icons.
- [ ] Benefits written as aims; no "first/only/revolutionary"; targets read as **Target**; standard footer "Assistive prototype, not a medical device."
- [ ] Never show or write a guessed name.

**Imagery**
- [ ] No HUD / text "inside the lens". No real family photos or enrolment face data. No superseded hardware. No sad-elderly stock.
- [ ] No hand-drawn logo; set the name in Inter Tight 700 in `accent` (or `on-accent` on teal).

**Sound (site)**
- [ ] Sound starts only after tapping "Put on the glasses"; mute always visible after that; every spoken line captioned.
- [ ] Only the three earcons: `tone-press`, `tone-reminder`, `tone-help`.

**Anti-patterns**
- [ ] None of the 20 banned patterns in §1A appear anywhere in the output.

---

## 1A. Banned patterns (generic "AI template" tells)

These patterns make a page look machine-made and generic. Never use them on any I.R.I.S. surface (site, deck, app, print), even when a component library, template or reference includes them. If a third-party component ships with one, remove it. Check the finished work against this list before you hand it over.

| # | Never | Do instead (from this system) |
| --- | --- | --- |
| 1 | **Arrows on every button** (→, ↗, chevrons after the label) | Plain sentence-case label in the `button` style. An arrow only where it means real direction, e.g. a "Next" control in a carousel or a link that leaves the site, and never as decoration. |
| 2 | **Little dots between words** (`·`, `•`, `/` used as decorative separators in headlines, nav, meta lines or eyebrows) | Separate items with spacing (`space-8` to `space-16`), line breaks or a real list. |
| 3 | **Overusing eyebrows** (an `overline` above every heading) | `overline` only where it adds information the heading lacks: at most one per major section, and not above every card or sub-heading. Most headings stand alone. |
| 4 | **Cream backgrounds** (beige, off-white, paper, warm-neutral tints) | `surface-100` (#ffffff light / #0c1d1a dark) and `surface-200` only. No other background colours. |
| 5 | **One italic word in the headline** (a single emphasised or italic or serif word for "flair") | Headlines set in one style, upright. Emphasis, if any, comes from `accent` colour on a word or phrase, used sparingly. The system has no italic styles. |
| 6 | **Sparkle icons** (✨, stars or "AI magic" glyphs) | One outline icon set, one stroke weight, 20 or 24px, `accent` or `ink`, and only where the icon means something. |
| 7 | **Everything in a card** | Default to open layout on `surface-100` with spacing doing the grouping. Use a card (`surface-200`, `radius-8`/`radius-12`) only for genuinely separate, self-contained items (a feature status, a caregiver alert, a modal). |
| 8 | **The word "quiet"** in copy | Say what actually happens ("No screen. It speaks only when you press."). The same goes for "calm", "seamless" and "effortless": show the behaviour instead of using the adjective. |
| 9 | **Numbered sections** (01 / 02 / 03, "Step 1" labels used as decoration) | Plain headings. Number things only when order truly matters to the reader (setup steps in the caregiver app). |
| 10 | **Pulsing green dots** ("live" or "online" indicators that pulse or glow) | Status dots (`radius-full`) are static, use system colours only (`accent`, `border`, `alert`), and always sit next to a text label. No green outside the teal; no pulse, ping or glow animation. |
| 11 | **Blurry glows behind the hero** (blurred colour blobs, auras, radial glows, mesh backgrounds) | Flat `surface-100`, a full-bleed `accent` section (light mode, once or twice per page) or a real team photo. No blur effects as decoration. |
| 12 | **Instrument Serif** (or any serif or display face that isn't in the system) | Inter Tight for display and headings, Inter for everything else. No third family, except a Nastaliq face if the app ever shows Urdu (§7.1). |
| 13 | **Coloured left borders** (an accent stripe on the left edge of cards, quotes or callouts) | Group with `surface-200` fill or a full 1px `border` outline. No one-sided accent bars. |
| 14 | **Three icon cards in a row** (the icon + title + blurb ×3 features grid) | Show features through the product: a real photo, the caption bar ("What the wearer hears"), the One Button demo, or the status table. Vary the layout; avoid the identical three-up grid. |
| 15 | **Pills above the headline** (rounded "New" / "Beta" / "Introducing…" badges over the hero title) | No badge above the hero. If a status must be shown, use the status styles in §6.5 next to the thing it describes, at `radius-4`, never as a hero ornament. |
| 16 | **The word "real"** ("real results", "real impact", "for real people") | Use specifics instead: names, places, what the device does. Concrete detail proves it's real. |
| 17 | **Made-up stats** (invented percentages, user counts, "10x" claims) | Only statistics with a source the team has checked, and targets labelled **Target** (§3.1). If there's no checked number, use no number. |
| 18 | **Two-word sentences** (punchy fragment stacks: "Simple. Smart. Safe.") | Full, short, plain sentences. Fragments only when they carry real information, and never as a run of three. |
| 19 | **Sections fading in on scroll** (fade-up or slide-in reveals on every section) | Content is visible on load. Motion is reserved for real state changes and the pitch site's deliberate scene transitions (400–600ms), each with a reduced-motion version. |
| 20 | **Dithering** (dither, grain, halftone, noise or pixel-pattern textures and image effects) | Clean flat colour and unprocessed team photos. No texture overlays. |

**How to apply this list**
- This list is about what ships to the audience: copy, layout and visuals. The brand book's own description of the brand (e.g. "warm and quiet in how the product speaks") is guidance for you, not copy to reuse.
- When a pattern seems necessary, it usually means the content is thin. Fix the content (a specific fact, a real photo, a clear sentence), not the decoration.
- When unsure, choose the plainest option that uses only existing tokens, and flag it.

---

## 2. Who we are

I.R.I.S. (Identity Recognition & Interactive System) is a pair of assistive smart glasses and one Android app for people living with dementia and the family members who care for them. It is a final year project at UMT Iqbal Campus, Sialkot, with startup potential. This brand book covers the pitch site, the pitch deck, the app's caregiver screens and anything printed. Read it before you design or write for I.R.I.S.

### Who we are, in one breath

Glasses with a camera, one button and a bone-conduction speaker send pictures to the wearer's phone. The phone does the thinking, on the device, and speaks back: who is in front of you, time for your medicine, time to eat, what this label says, and a calm way home. Family caregivers set it up and get alerts from their own phones.

Three ideas carry the brand:

- **Sound first.** The glasses have no screen. Everything the wearer gets is a voice or a tone, so sound is the brand's main material, not decoration.
- **One button.** The wearer never touches the phone. Single, double and long press do everything. Simplicity is the feature.
- **Calm tech, made in Sialkot.** Bold and technical in how we present the work, warm and quiet in how the product speaks to the wearer.

---

## 3. Voice and tone

We have two voices. Never mix them up.

| | The team's voice (site, deck, posts) | The product's voice (what the wearer hears) |
| --- | --- | --- |
| Feel | Bold, techy, a little playful | Calm, slow, kind, short |
| Person | "We" for the team, "you" for the reader | "You" for the wearer; names and relationships, never labels |
| Example | "One button does six jobs, and there's no screen." | "This is Sara, your daughter." |
| Humour | Yes, about us and our build journey | Never |

Rules for both:

- Write in plain English, short sentences, sentence case for headings and buttons ("Put on the glasses", not "Put On The Glasses").
- No emoji in product copy, captions or the deck. A single emoji in a social post is fine.
- Name the person living with dementia as "the wearer" or "a person living with dementia". Never "patient" in public copy, never "sufferer", never "victim". ("Manage Patient" stays as the app's screen name.)
- The wearer is never the joke, the player or a "level". Playfulness belongs to the team's progress story.
- Pakistani touches are everyday and specific: a home, a chai cup, a market lane, an Urdu greeting, a family name. No flag, crescent or truck-art pastiche.

### 3.1 What we never claim

I.R.I.S. is an assistive prototype, not a medical device. Every surface that describes the product must stay inside these lines:

- Benefits are **aims**: "aims to reduce distress", never "reduces distress".
- We never say we are first, only, or revolutionary.
- Targets read as **Target** until the team has a measured number with a date.
- Medication reminders record **acknowledgement, not ingestion**.
- Text reading is never for dosage decisions.
- Location features **support** supervision; they do not replace it.
- When recognition is unsure, I.R.I.S. stays silent or says "I'm not sure". We never show or write a guessed name.
- Any statistic needs a source the team has checked.

Standard footer line: "Assistive prototype, not a medical device."

### 3.2 Copy we reuse

Use these strings exactly.

| Where | String |
| --- | --- |
| Gate button | "Put on the glasses" |
| Gate link | "Continue without sound" |
| Caption bar label | "What the wearer hears" |
| Gentle hint | "Try a double-tap" |
| Uncertain match | "I'm not sure." |
| Help (long press) | "You're okay. I've told [name]. Please wait here or call them." |
| Standard footer | "Assistive prototype, not a medical device." |

---

## 4. Sound

Sound is central. Treat it with the same care as colour and type.

- **Voice.** Speak the way a calm relative would: one idea per line, the name first, under about eight words. English and Urdu are equal; write each line in both and have a native speaker check the Urdu.
- **Tones (earcons).** Use three short, soft tones and no others: `tone-press` ("I heard your press", under 150ms), `tone-reminder` (before a medication or meal reminder) and `tone-help` (before a help or reassurance message). Name the audio files by these names in the app and on the site. No alarms, sirens or buzzers in the wearer's ear; urgency goes to the caregiver's phone, not the wearer.
- **On the site.** Sound starts only after the visitor taps "Put on the glasses". A mute control is always visible after that. Every spoken line has a caption in the caption bar.
- **Visual sound.** When sound is shown on screen, draw it as a single-weight waveform or concentric rings in `accent`; on an `accent` fill, use `on-accent`. Keep it simple; never a fake audio meter.

| Earcon (file name) | Plays | Notes |
| --- | --- | --- |
| `tone-press` | "I heard your press" | under 150ms |
| `tone-reminder` | before a medication or meal reminder | |
| `tone-help` | before a help or reassurance message | |

---

## 5. [For Claude Code] Implementation notes for sound on the site

Restating §4 as build requirements:

- No audio may autoplay. Audio context starts only from the click handler of the "Put on the glasses" gate (round One Button, `radius-full`). "Continue without sound" enters the site with sound off.
- After the gate, a mute control is persistently visible.
- A caption bar labelled "What the wearer hears" shows every spoken line.
- Audio assets for earcons are named `tone-press`, `tone-reminder`, `tone-help` (extension of your choice).
- Waveform/ring visuals: single stroke weight, `accent` (or `on-accent` on an `accent` fill). No fake level meters.
- The site must be fully usable with sound off.

---

## 6. Colour

The palette is a duotone: a deep teal and white. Restraint is the point; the teal does all the brand work. Every colour token except `alert` sits on the same teal hue (169°), so light and dark mode both read as the same two colours.

### 6.1 Semantic colour tokens

| Job | Token | CSS variable | Light | Dark |
| --- | --- | --- | --- | --- |
| Page background | `surface-100` | `--surface-100` | #ffffff | #0c1d1a |
| Cards, panels, selected rows | `surface-200` | `--surface-200` | #e2f3f0 | #142925 |
| Main text | `ink` | `--ink` | #0c1d1a | #ffffff |
| Secondary text | `ink-muted` | `--ink-muted` | #4a6f68 | #a7c4be |
| Brand teal | `accent` | `--accent` | #0f7663 | #28bda2 |
| Text on a teal fill | `on-accent` | `--on-accent` | #ffffff | #0c1d1a |
| Control outlines | `border` | `--border` | #638880 | #527a72 |
| Keyboard focus | `focus-ring` | `--focus-ring` | follows `accent` (#0f7663) | follows `accent` (#28bda2) |
| Attention (functional) | `alert` | `--alert` | #c2410c | #f6865a |
| Text on an alert fill | `on-alert` | `--on-alert` | #ffffff | #0c1d1a |
| Literal white | `white` | `--white` | #ffffff | #3e3e3e |

### 6.2 Token usage notes (verbatim from the token definitions)

| Token | Usage |
| --- | --- |
| `surface-100` | Page background. Light: white. Dark: teal-black from the brand hue (169°), never pure black. Night scenes on the pitch site use the dark value. |
| `surface-200` | Raised surfaces: cards, panels, selected rows, full-bleed calm sections in dark mode. In dark mode it replaces most shadows. |
| `ink` | Main text and icons on surface-100 and surface-200 (light 17.4:1 and 15.2:1; dark 17.4:1 and 15.3:1). |
| `ink-muted` | Secondary text: captions, timestamps, helper text, metadata on surface-100 and surface-200 (light 5.6:1 and 4.9:1; dark 9.4:1 and 8.2:1). Never for body paragraphs. |
| `accent` | The brand teal. Links, headline highlights, primary button fill, active states, waveforms. Text on surface-100 and surface-200 (light 5.5:1 and 4.8:1; dark 7.4:1 and 6.5:1). Dark mode lightens it on the same hue so it stays readable. Never paint large dark-mode areas in it. |
| `on-accent` | Text and icons on an accent fill (5.5:1 light, 7.4:1 dark). Flips to dark in dark mode: white on the dark-mode accent is only 2.4:1, so never use white there. |
| `border` | Outlines of inputs, checkboxes and other controls, and outline-style status badges (3:1 or more on surface-100 and surface-200 in both themes). Use a 1px line. |
| `focus-ring` | Keyboard focus: a solid 2px ring with a 2px offset. Follows accent in each theme (3:1 or more on every surface). |
| `alert` | Functional only, not a brand colour: geofence exit, help pressed, the round One Button, errors. Always with a word or icon. Orange, not red, so it stays distinct from the teal for colour-blind viewers. Text on surface-100 (5.2:1 light, 7.0:1 dark). |
| `on-alert` | Text and icons on an alert fill (5.2:1 light, 7.0:1 dark). |
| `white` | Literal white that never changes with the theme: logo on photos, the full-bleed accent section in light mode (in dark mode that section uses surface-200 with ink text). For backgrounds use surface-100; for text on accent use on-accent. |

### 6.3 Colour rules

- Build every screen from the semantic tokens above, never from raw hex values, so dark mode works for free.
- Set pages on `surface-100` and text in `ink`. Use `ink-muted` only for captions, timestamps and helper text, never for paragraphs.
- Use `accent` for brand moments: headlines and highlights, links, the primary button fill, active states, waveforms.
- Put `on-accent` on any `accent` fill, never `white`: in dark mode the accent is light and white text on it is only 2.4:1.
- Large areas may flip: a full-bleed `accent` section with `on-accent` type is the brand's boldest move in light mode. Use it once or twice per page. In dark mode, make that section `surface-200` with `accent` headlines instead; big areas of bright teal glare at night.
- `white` is literal white that never changes with the theme (a logo on a photo). It is not a background token.
- Never introduce a gradient, a second brand hue or a purple.

### 6.4 Dark mode

Dark mode swaps the jobs of the two brand colours: a teal-black (`surface-100` #0c1d1a) becomes the background, white becomes the text, and the accent moves lighter on the same hue (#28bda2), because the light-mode teal on a dark background is only 3.1:1.

- Switch themes with `data-theme="dark"` on `<html>`. Light is the default.
- Never use pure black. The teal-black keeps the duotone and is easier on the eyes.
- Shadows barely show on dark surfaces. Raise things with `surface-200` and a `border` line first; the dark shadow values add only a faint light ring.
- On the pitch site, night scenes use the dark theme and day scenes the light one, so the theme change is part of the story.
- In the Android app, follow the phone's system setting.

### 6.5 Alert and status

`alert` is the only colour outside the duotone, and it is functional: geofence exits, the help state, errors and the round One Button. It is orange, not red, so it stays distinct from the green-leaning teal for colour-blind viewers. Always pair it with a word or an icon ("Left safe zone"). Never use it in the wearer's ear as an alarm; urgency goes to the caregiver.

Show progress and feature status without new hues, and always with a text label:

| Status | Style |
| --- | --- |
| Works today | `accent` fill, `on-accent` label |
| In progress | `accent` 1px outline, `accent` label |
| Partly working | `border` outline with an `accent` half-fill or stripe, `ink` label |
| Planned / waiting | `border` outline, `ink-muted` label |
| Problem / alert | `alert` fill, `on-alert` label |

### 6.6 Contrast (WCAG 2, checked in both themes)

| Pair | Light | Dark |
| --- | --- | --- |
| `ink` on `surface-100` / `surface-200` | 17.4 / 15.2 | 17.4 / 15.3 |
| `ink-muted` on `surface-100` / `surface-200` | 5.6 / 4.9 | 9.4 / 8.2 |
| `accent` on `surface-100` / `surface-200` | 5.5 / 4.8 | 7.4 / 6.5 |
| `on-accent` on `accent` | 5.5 | 7.4 |
| `alert` on `surface-100` / `surface-200` | 5.2 / 4.5 | 7.0 / 6.2 |
| `on-alert` on `alert` | 5.2 | 7.0 |
| `border` on `surface-100` / `surface-200` (3:1 needed) | 3.9 / 3.4 | 3.6 / 3.2 |

Every text pair passes AA (4.5:1). Every control outline and focus ring passes 3:1.

Other ratios quoted in the source: white text on the dark-mode accent is only **2.4:1** (forbidden); light-mode teal on a dark background is only **3.1:1** (why the accent lightens in dark mode).

### 6.7 How to write a colour in code

```css
/* in a page's CSS, in the light theme: the token's name, with its light value as the fallback,
   so the page draws whether or not it links tokens.css */
color: var(--surface-100, #ffffff);

/* a page in another theme: link or inline tokens.css, put data-theme="dark" on the element that
   wraps the page, and take each fallback from the dark column; where tokens.css cannot be linked,
   the value alone, from that theme's column */
color: var(--surface-100, #0c1d1a);

/* on a slide, in a chart's options, or anywhere else var() cannot go, and in an SVG attribute
   such as fill, which not every browser reads var() in: the value alone, from the column of the
   theme it is in */
color: #ffffff;
```

Same pattern for every colour token, e.g. `var(--ink, #0c1d1a)` / `var(--ink, #ffffff)`, `var(--on-accent, #ffffff)` / `var(--on-accent, #0c1d1a)`, `var(--border, #638880)` / `var(--border, #527a72)`, `var(--accent, #0f7663)` / `var(--accent, #28bda2)`.

---

## 7. Type

Two families, the same as the pitch deck: **Inter Tight** (`inter-tight`) for display and headings, **Inter** (`inter`) for everything else. Both ship as variable font files in this system; on the pitch site load them from Fontsource under the same names.

### 7.1 Type rules

- `display-xl` once per page for the hero; `display-lg` for big section openers.
- `heading-xl` to `heading-xs` map to H1 to H5. Do not skip levels for looks.
- On screens under 768px wide (phones, the Android app), swap each display and heading style for its `-mobile` twin in the Mobile group: `display-xl-mobile` 40px, `display-lg-mobile` 36px, `heading-xl-mobile` 32px, `heading-lg-mobile` 28px, `heading-md-mobile` 24px, `heading-sm-mobile` 20px. On the web, a CSS `clamp()` between the two sizes is fine. `heading-xs` and all text styles keep one size everywhere.
- `body-md` is the default paragraph; `body-lg` for lead text under a heading; `body-sm` for secondary text in cards and tables.
- `label` for form labels, tabs and nav; `button` for button text only.
- `overline` is always uppercase and sits above a heading as an eyebrow ("RECOGNISE LOVED ONES").
- `caption` (12px) is for timestamps and helper text on the web only. In the caregiver app keep readable text at 14px (`body-sm`) or larger; many caregivers are older adults.
- Set "I.R.I.S." with full stops in running text. In large display type the dots may be kept or dropped, but be consistent within one piece.
- Urdu: spoken output is English and Urdu, and the website is English only. Inter has no Urdu script. If the app ever shows Urdu text, add a Nastaliq face (for example Noto Nastaliq Urdu) as a third family; until the team decides, keep on-screen text in English.

### 7.2 Type styles — Desktop group (default for desktop web, slides and print)

Headings in Inter Tight, text in Inter. On screens under 768px wide, swap the display and heading styles for their -mobile versions in the Mobile group.

All styles: `font-style: normal`, no optical-size override.

| Style | Class / variable | Size | Line height | Weight | Letter spacing | Family | HTML | Usage |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `display-xl` | `.display-xl` / `--text-display-xl` | 72px | 1 | 700 | -0.03em | inter-tight | hero | Hero headline only, once per page. Under 768px use display-xl-mobile. |
| `display-lg` | `.display-lg` / `--text-display-lg` | 56px | 1.0714 | 600 | -0.025em | inter-tight | | Big section openers and secondary hero text. Under 768px use display-lg-mobile. |
| `heading-xl` | `.heading-xl` / `--text-heading-xl` | 44px | 1.0909 | 600 | -0.02em | inter-tight | H1 | Page titles (H1). Under 768px use heading-xl-mobile. |
| `heading-lg` | `.heading-lg` / `--text-heading-lg` | 36px | 1.1111 | 600 | -0.02em | inter-tight | H2 | Main section headings (H2). Under 768px use heading-lg-mobile. |
| `heading-md` | `.heading-md` / `--text-heading-md` | 28px | 1.1429 | 600 | -0.015em | inter-tight | H3 | Subsection headings (H3). Under 768px use heading-md-mobile. |
| `heading-sm` | `.heading-sm` / `--text-heading-sm` | 22px | 1.2727 | 600 | -0.01em | inter-tight | H4 | Card titles, modal titles (H4). Under 768px use heading-sm-mobile. |
| `heading-xs` | `.heading-xs` / `--text-heading-xs` | 18px | 1.3333 | 600 | -0.005em | inter-tight | H5 | Small headings, list group titles (H5). |
| `body-lg` | `.body-lg` / `--text-body-lg` | 18px | 1.5556 | 400 | 0em | inter | | Intro paragraphs and lead text under headings. |
| `body-md` | `.body-md` / `--text-body-md` | 16px | 1.5 | 400 | 0em | inter | p | Default body text for all paragraphs. |
| `body-sm` | `.body-sm` / `--text-body-sm` | 14px | 1.4286 | 400 | 0em | inter | | Secondary text, descriptions in cards and tables. |
| `caption` | `.caption` / `--text-caption` | 12px | 1.3333 | 400 | 0.01em | inter | | Captions, timestamps, helper text under inputs, on the web only. In the caregiver app keep readable text at 14px or more (use body-sm). |
| `label` | `.label` / `--text-label` | 14px | 1.4286 | 500 | 0em | inter | | Form labels, tabs, nav links. |
| `button` | `.button` / `--text-button` | 16px | 1 | 600 | 0em | inter | | Button text only. |
| `overline` | `.overline` / `--text-overline` | 12px | 1.3333 | 600 | 0.08em | inter | | Small uppercase eyebrow above headings; always uppercase. |

### 7.3 Type styles — Mobile group (screens under 768px: phones, the Android app)

Display and heading sizes for screens under 768px wide. Text styles (body, label, button, caption, overline) and heading-xs are the same on all screens.

| Style | Class / variable | Size | Line height | Weight | Letter spacing | Family | Replaces | Usage |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `display-xl-mobile` | `.display-xl-mobile` / `--text-display-xl-mobile` | 40px | 1.1 | 700 | -0.025em | inter-tight | display-xl | Hero headline on phones (390px wide), once per page. |
| `display-lg-mobile` | `.display-lg-mobile` / `--text-display-lg-mobile` | 36px | 1.1111 | 600 | -0.02em | inter-tight | display-lg | Big section openers on phones. |
| `heading-xl-mobile` | `.heading-xl-mobile` / `--text-heading-xl-mobile` | 32px | 1.125 | 600 | -0.02em | inter-tight | heading-xl | Page titles (H1) on phones. |
| `heading-lg-mobile` | `.heading-lg-mobile` / `--text-heading-lg-mobile` | 28px | 1.1429 | 600 | -0.015em | inter-tight | heading-lg | Main section headings (H2) on phones. |
| `heading-md-mobile` | `.heading-md-mobile` / `--text-heading-md-mobile` | 24px | 1.1667 | 600 | -0.01em | inter-tight | heading-md | Subsection headings (H3) on phones. |
| `heading-sm-mobile` | `.heading-sm-mobile` / `--text-heading-sm-mobile` | 20px | 1.3 | 600 | -0.01em | inter-tight | heading-sm | Card titles, modal titles (H4) on phones. heading-xs and all text styles keep their size on phones. |

### 7.4 Families and font files

| Family key | Family name | CSS variable | Stack | File (in this system) | Weight range | Style | Slides `faces` key |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `inter-tight` | Inter Tight | `--font-inter-tight` | `'Inter Tight', system-ui, sans-serif` | `fonts/InterTight-VariableFont_wght.ttf` | 100 900 | normal | `inter-tight` |
| `inter` | Inter | `--font-inter` | `'Inter', system-ui, sans-serif` | `fonts/Inter-VariableFont_opsz_wght.ttf` | 100 900 | normal | `inter` |

- `tokens.css` loads each font from its file, by path (relative `fonts/…`), with `font-display: swap`.
- On the pitch site, load both from **Fontsource** under the same names (`Inter Tight`, `Inter`) — e.g. `@fontsource-variable/inter-tight` and `@fontsource-variable/inter` — and keep the family names identical so the stacks above resolve.
- For any other page, one file per family is enough (the upright face nearest regular weight; bold and italic synthesize), declared with `@font-face { font-family: "<family>"; src: url(<file>) }`.

### 7.5 How to write a type style in code

```css
/* any surface: a style's values from the tables */
font: 700 72px/1 'Inter Tight', system-ui, sans-serif; letter-spacing: -0.03em;

/* a page that links or inlines tokens.css: prefer the variables, so a change to tokens.css reaches the page */
font: var(--text-display-xl); letter-spacing: -0.03em;
font-family: var(--font-inter-tight);   /* the family alone */
```

Note: the `--text-*` shorthand variables do **not** include letter-spacing — set `letter-spacing` alongside them (or use the `.class` versions, which do).

Responsive `clamp()` (allowed on the web) — example between the two sizes of `display-xl`:

```css
.hero-title {
  font-family: var(--font-inter-tight);
  font-weight: 700;
  font-size: clamp(40px, <fluid value>, 72px); /* display-xl-mobile → display-xl */
}
```

---

## 8. Space, radius and shadow

- Space in the `space-` steps only. Typical pairs: `space-16` side margin on Android, `space-24` card padding, `space-48` section padding on mobile, `space-96` on desktop and as the safe margin on 1920×1080 slides.
- Layout surfaces (sections, slides, images) use `radius-0`. Controls use `radius-6`, small cards `radius-8`, large cards and modals `radius-12`, never more.
- `radius-full` is for avatars, toggles and status dots, plus one exception for buttons: the circular **One Button** (the site's "Put on the glasses" gate and the button demo), because it stands for the real round button on the glasses.
- Use `shadow-sm` for raised controls, `shadow-md` for popovers and hover, `shadow-lg` for modals only. Prefer a flat `surface-200` block over a shadow. In dark mode, raise with `surface-200` and a `border` line.

### 8.1 Spacing tokens (15)

| Token | Value | Usage |
| --- | --- | --- |
| `--space-2` | 2px | Hairline nudges only: icon to badge, optical alignment fixes. |
| `--space-4` | 4px | Tightest gap: icon and text inside chips/tags, caption to its image. |
| `--space-8` | 8px | Icon to text in buttons, gap between closely related inline items. |
| `--space-12` | 12px | Label to input, vertical padding in buttons, compact list item gaps. |
| `--space-16` | 16px | Default inner padding for inputs and small cards; Android screen side margin; gap between form fields. |
| `--space-24` | 24px | Card padding, gap between cards, heading to its paragraph. |
| `--space-32` | 32px | Padding in large cards and modals, gap between groups inside a section. |
| `--space-40` | 40px | Gap between subsections; content to its button group. |
| `--space-48` | 48px | Gap between major blocks in a section; slide content gaps; mobile section padding. |
| `--space-64` | 64px | Section padding on tablet; gap between columns on slides and posters. |
| `--space-80` | 80px | Section padding on small desktop; title to content on slides |
| `--space-96` | 96px | Desktop section padding; outer safe margin on 1920×1080 slides. |
| `--space-128` | 128px | Hero padding, large breaks between page sections on desktop. |
| `--space-160` | 160px | Poster margins, dramatic whitespace around a single headline. |
| `--space-192` | 192px | Largest gap: poster and large-canvas margins, full-bleed hero breathing room. |

The scale is exactly: **2, 4, 8, 12, 16, 24, 32, 40, 48, 64, 80, 96, 128, 160, 192** (px). No other values.

```css
padding: 2px;                 /* any surface: the token's value */
padding: var(--space-2);      /* a page that links or inlines tokens.css: prefer the token */
```

### 8.2 Radius tokens (7)

| Token | Value | Usage |
| --- | --- | --- |
| `--radius-0` | 0px | Default for layout: sections, slides, posters, full-bleed images, tables, dividers. |
| `--radius-2` | 2px | Checkboxes, inline code, tiny badges, focus rings on small elements. |
| `--radius-4` | 4px | Tags, chips, small buttons, tooltips. |
| `--radius-6` | 6px | Buttons and inputs (default control radius). |
| `--radius-8` | 8px | Dropdowns, menus, popovers, small cards, thumbnails. |
| `--radius-12` | 12px | Large cards, modals, image containers. Maximum radius for any rectangle. |
| `--radius-full` | 999px | Avatars, toggles and status dots. One exception for buttons: the circular One Button (the site's "Put on the glasses" gate and the button demo), because it stands for the round button on the glasses. No other button is round. |

### 8.3 Shadow tokens (3)

| Token | Light | Dark | Usage |
| --- | --- | --- | --- |
| `--shadow-sm` | `0 0 0 1px #0000000f, 0 2px 4px 1px #0000000a` | `0 0 0 1px #ffffff1a, 0 2px 4px 1px #00000066` | Pressed or raised controls, sticky headers. In dark mode shadows barely show: the dark value adds a faint light ring, and a raised surface should also use surface-200. |
| `--shadow-md` | `0 0 0 1px #0000000f, 0 4px 12px #00000014` | `0 0 0 1px #ffffff1a, 0 4px 12px #00000080` | Dropdowns, popovers, tooltips, hover state on cards. In dark mode shadows barely show: the dark value adds a faint light ring, and a raised surface should also use surface-200. |
| `--shadow-lg` | `0 0 0 1px #0000000f, 0 2px 6px #0000000f, 0 12px 32px #0000001f` | `0 0 0 1px #ffffff1f, 0 2px 6px #00000066, 0 12px 32px #00000099` | Modals, sheets, dialogs only. In dark mode shadows barely show: the dark value adds a faint light ring, and a raised surface should also use surface-200. |

Shadows are theme-aware: `var(--shadow-sm)` picks up the dark value automatically under `data-theme="dark"`.

---

## 9. Motion

- Keep motion calm. Use about 150ms for small state changes (press, hover, toggle), 250ms for panels and cards, and 400 to 600ms for scene transitions on the pitch site. Ease out when things arrive, ease in when they leave.
- Nothing flashes, shakes or bounces, and nothing moves faster than the eye can follow.
- Every animation has a reduced-motion version that cuts or fades instead.

| Use | Duration | Easing |
| --- | --- | --- |
| Small state changes (press, hover, toggle) | ~150ms | ease-out arriving / ease-in leaving |
| Panels and cards | ~250ms | ease-out arriving / ease-in leaving |
| Scene transitions (pitch site) | 400–600ms | ease-out arriving / ease-in leaving |

**[For Claude Code]** Wrap all motion so `@media (prefers-reduced-motion: reduce)` (or the equivalent in GSAP / Framer Motion / Android's animator-duration setting) replaces movement with a cut or a fade. No spring overshoot, no bounce, no shake, no flashing.

---

## 10. Imagery and iconography

### 10.1 Imagery

- Real photos of the team, the dev board and the app, taken by the team. Only people who have consented appear.
- Never use real family photos or anyone's face data from enrolment.
- The glasses have no display: never draw a heads-up display, floating labels or text "inside the lens". Show what the wearer hears as a caption outside the image.
- Do not show superseded designs: no Raspberry Pi on the glasses, no compute puck, nothing that implies it works with the phone switched off.
- Stock photos of elderly people looking sad or confused are off-brand. Show daily life: a kitchen, a doorway, a lane, a cup of chai.

### 10.2 Logo and wordmark

- The system has no logo files yet. Until the I.R.I.S. logo is added here, set the name in Inter Tight 700 in `accent` (or `on-accent` on a teal fill), and do not redraw the logo by hand. When the logo arrives, check that its teal matches `accent`.

### 10.3 Icons

- When icons are needed, use one outline set at one stroke weight, sized 20 or 24px, in `accent` or `ink`. No emoji as icons.

---

## 11. Accessibility

- Text meets WCAG 2 AA in both themes: 4.5:1, or 3:1 at 24px and above. The contrast table under Colour (§6.6) lists every pair.
- Colour is never the only signal: badges, alerts and states carry words.
- Every animation has a reduced-motion version; every spoken line has a caption; everything works with sound off.
- Focus is a solid 2px `focus-ring` with a 2px offset, on every surface and in both themes.

```css
:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 2px;
}
```

---

## 12. Token source files

### 12.1 `tokens.css` (complete, unchanged)

Place next to a `fonts/` folder holding `InterTight-VariableFont_wght.ttf` and `Inter-VariableFont_opsz_wght.ttf` (or change the two `url()`s to where your fonts live / to Fontsource).

```css
/* I.R.I.S. — generated from tokens.json */
:root, [data-theme="light"] {
  --surface-100: #ffffff; /* Page background. Light: white. Dark: teal-black from the brand hue (169°), never pure black. Night scenes on the pitch site use the dark value. */
  --surface-200: #e2f3f0; /* Raised surfaces: cards, panels, selected rows, full-bleed calm sections in dark mode. In dark mode it replaces most shadows. */
  --ink: #0c1d1a; /* Main text and icons on surface-100 and surface-200 (light 17.4:1 and 15.2:1; dark 17.4:1 and 15.3:1). */
  --ink-muted: #4a6f68; /* Secondary text: captions, timestamps, helper text, metadata on surface-100 and surface-200 (light 5.6:1 and 4.9:1; dark 9.4:1 and 8.2:1). Never for body paragraphs. */
  --accent: #0f7663; /* The brand teal. Links, headline highlights, primary button fill, active states, waveforms. Text on surface-100 and surface-200 (light 5.5:1 and 4.8:1; dark 7.4:1 and 6.5:1). Dark mode lightens it on the same hue so it stays readable. Never paint large dark-mode areas in it. */
  --on-accent: #ffffff; /* Text and icons on an accent fill (5.5:1 light, 7.4:1 dark). Flips to dark in dark mode: white on the dark-mode accent is only 2.4:1, so never use white there. */
  --border: #638880; /* Outlines of inputs, checkboxes and other controls, and outline-style status badges (3:1 or more on surface-100 and surface-200 in both themes). Use a 1px line. */
  --focus-ring: var(--accent); /* Keyboard focus: a solid 2px ring with a 2px offset. Follows accent in each theme (3:1 or more on every surface). */
  --alert: #c2410c; /* Functional only, not a brand colour: geofence exit, help pressed, the round One Button, errors. Always with a word or icon. Orange, not red, so it stays distinct from the teal for colour-blind viewers. Text on surface-100 (5.2:1 light, 7.0:1 dark). */
  --on-alert: #ffffff; /* Text and icons on an alert fill (5.2:1 light, 7.0:1 dark). */
  --white: #ffffff; /* Literal white that never changes with the theme: logo on photos, the full-bleed accent section in light mode (in dark mode that section uses surface-200 with ink text). For backgrounds use surface-100; for text on accent use on-accent. */
  --shadow-sm: 0 0 0 1px #0000000f, 0 2px 4px 1px #0000000a; /* Pressed or raised controls, sticky headers. In dark mode shadows barely show: the dark value adds a faint light ring, and a raised surface should also use surface-200. */
  --shadow-md: 0 0 0 1px #0000000f, 0 4px 12px #00000014; /* Dropdowns, popovers, tooltips, hover state on cards. In dark mode shadows barely show: the dark value adds a faint light ring, and a raised surface should also use surface-200. */
  --shadow-lg: 0 0 0 1px #0000000f, 0 2px 6px #0000000f, 0 12px 32px #0000001f; /* Modals, sheets, dialogs only. In dark mode shadows barely show: the dark value adds a faint light ring, and a raised surface should also use surface-200. */
}
[data-theme="dark"] {
  --surface-100: #0c1d1a;
  --surface-200: #142925;
  --ink: #ffffff;
  --ink-muted: #a7c4be;
  --accent: #28bda2;
  --on-accent: #0c1d1a;
  --border: #527a72;
  --focus-ring: var(--accent);
  --alert: #f6865a;
  --on-alert: #0c1d1a;
  --white: #3e3e3e;
  --shadow-sm: 0 0 0 1px #ffffff1a, 0 2px 4px 1px #00000066;
  --shadow-md: 0 0 0 1px #ffffff1a, 0 4px 12px #00000080;
  --shadow-lg: 0 0 0 1px #ffffff1f, 0 2px 6px #00000066, 0 12px 32px #00000099;
}
:root {
  --space-2: 2px; /* Hairline nudges only: icon to badge, optical alignment fixes. */
  --space-4: 4px; /* Tightest gap: icon and text inside chips/tags, caption to its image. */
  --space-8: 8px; /* Icon to text in buttons, gap between closely related inline items. */
  --space-12: 12px; /* Label to input, vertical padding in buttons, compact list item gaps. */
  --space-16: 16px; /* Default inner padding for inputs and small cards; Android screen side margin; gap between form fields. */
  --space-24: 24px; /* Card padding, gap between cards, heading to its paragraph. */
  --space-32: 32px; /* Padding in large cards and modals, gap between groups inside a section. */
  --space-40: 40px; /* Gap between subsections; content to its button group. */
  --space-48: 48px; /* Gap between major blocks in a section; slide content gaps; mobile section padding. */
  --space-64: 64px; /* Section padding on tablet; gap between columns on slides and posters. */
  --space-80: 80px; /* Section padding on small desktop; title to content on slides */
  --space-96: 96px; /* Desktop section padding; outer safe margin on 1920×1080 slides. */
  --space-128: 128px; /* Hero padding, large breaks between page sections on desktop. */
  --space-160: 160px; /* Poster margins, dramatic whitespace around a single headline. */
  --space-192: 192px; /* Largest gap: poster and large-canvas margins, full-bleed hero breathing room. */
  --radius-0: 0px; /* Default for layout: sections, slides, posters, full-bleed images, tables, dividers. */
  --radius-2: 2px; /* Checkboxes, inline code, tiny badges, focus rings on small elements. */
  --radius-4: 4px; /* Tags, chips, small buttons, tooltips. */
  --radius-6: 6px; /* Buttons and inputs (default control radius). */
  --radius-8: 8px; /* Dropdowns, menus, popovers, small cards, thumbnails. */
  --radius-12: 12px; /* Large cards, modals, image containers. Maximum radius for any rectangle. */
  --radius-full: 999px; /* Avatars, toggles and status dots. One exception for buttons: the circular One Button (the site's "Put on the glasses" gate and the button demo), because it stands for the round button on the glasses. No other button is round. */
  --font-inter-tight: 'Inter Tight', system-ui, sans-serif;
  --font-inter: 'Inter', system-ui, sans-serif;
  --text-display-xl: 700 72px/1 var(--font-inter-tight); /* Hero headline only, once per page. Under 768px use display-xl-mobile. */
  --text-display-lg: 600 56px/1.0714 var(--font-inter-tight); /* Big section openers and secondary hero text. Under 768px use display-lg-mobile. */
  --text-heading-xl: 600 44px/1.0909 var(--font-inter-tight); /* Page titles (H1). Under 768px use heading-xl-mobile. */
  --text-heading-lg: 600 36px/1.1111 var(--font-inter-tight); /* Main section headings (H2). Under 768px use heading-lg-mobile. */
  --text-heading-md: 600 28px/1.1429 var(--font-inter-tight); /* Subsection headings (H3). Under 768px use heading-md-mobile. */
  --text-heading-sm: 600 22px/1.2727 var(--font-inter-tight); /* Card titles, modal titles (H4). Under 768px use heading-sm-mobile. */
  --text-heading-xs: 600 18px/1.3333 var(--font-inter-tight); /* Small headings, list group titles (H5). */
  --text-body-lg: 400 18px/1.5556 var(--font-inter); /* Intro paragraphs and lead text under headings. */
  --text-body-md: 400 16px/1.5 var(--font-inter); /* Default body text for all paragraphs. */
  --text-body-sm: 400 14px/1.4286 var(--font-inter); /* Secondary text, descriptions in cards and tables. */
  --text-caption: 400 12px/1.3333 var(--font-inter); /* Captions, timestamps, helper text under inputs, on the web only. In the caregiver app keep readable text at 14px or more (use body-sm). */
  --text-label: 500 14px/1.4286 var(--font-inter); /* Form labels, tabs, nav links. */
  --text-button: 600 16px/1 var(--font-inter); /* Button text only. */
  --text-overline: 600 12px/1.3333 var(--font-inter); /* Small uppercase eyebrow above headings; always uppercase. */
  --text-display-xl-mobile: 700 40px/1.1 var(--font-inter-tight); /* Hero headline on phones (390px wide), once per page. */
  --text-display-lg-mobile: 600 36px/1.1111 var(--font-inter-tight); /* Big section openers on phones. */
  --text-heading-xl-mobile: 600 32px/1.125 var(--font-inter-tight); /* Page titles (H1) on phones. */
  --text-heading-lg-mobile: 600 28px/1.1429 var(--font-inter-tight); /* Main section headings (H2) on phones. */
  --text-heading-md-mobile: 600 24px/1.1667 var(--font-inter-tight); /* Subsection headings (H3) on phones. */
  --text-heading-sm-mobile: 600 20px/1.3 var(--font-inter-tight); /* Card titles, modal titles (H4) on phones. heading-xs and all text styles keep their size on phones. */
}
.display-xl {
  font-family: var(--font-inter-tight);
  font-size: 72px;
  line-height: 1;
  font-weight: 700;
  letter-spacing: -0.03em;
}
.display-lg {
  font-family: var(--font-inter-tight);
  font-size: 56px;
  line-height: 1.0714;
  font-weight: 600;
  letter-spacing: -0.025em;
}
.heading-xl {
  font-family: var(--font-inter-tight);
  font-size: 44px;
  line-height: 1.0909;
  font-weight: 600;
  letter-spacing: -0.02em;
}
.heading-lg {
  font-family: var(--font-inter-tight);
  font-size: 36px;
  line-height: 1.1111;
  font-weight: 600;
  letter-spacing: -0.02em;
}
.heading-md {
  font-family: var(--font-inter-tight);
  font-size: 28px;
  line-height: 1.1429;
  font-weight: 600;
  letter-spacing: -0.015em;
}
.heading-sm {
  font-family: var(--font-inter-tight);
  font-size: 22px;
  line-height: 1.2727;
  font-weight: 600;
  letter-spacing: -0.01em;
}
.heading-xs {
  font-family: var(--font-inter-tight);
  font-size: 18px;
  line-height: 1.3333;
  font-weight: 600;
  letter-spacing: -0.005em;
}
.body-lg {
  font-family: var(--font-inter);
  font-size: 18px;
  line-height: 1.5556;
  font-weight: 400;
  letter-spacing: 0em;
}
.body-md {
  font-family: var(--font-inter);
  font-size: 16px;
  line-height: 1.5;
  font-weight: 400;
  letter-spacing: 0em;
}
.body-sm {
  font-family: var(--font-inter);
  font-size: 14px;
  line-height: 1.4286;
  font-weight: 400;
  letter-spacing: 0em;
}
.caption {
  font-family: var(--font-inter);
  font-size: 12px;
  line-height: 1.3333;
  font-weight: 400;
  letter-spacing: 0.01em;
}
.label {
  font-family: var(--font-inter);
  font-size: 14px;
  line-height: 1.4286;
  font-weight: 500;
  letter-spacing: 0em;
}
.button {
  font-family: var(--font-inter);
  font-size: 16px;
  line-height: 1;
  font-weight: 600;
  letter-spacing: 0em;
}
.overline {
  font-family: var(--font-inter);
  font-size: 12px;
  line-height: 1.3333;
  font-weight: 600;
  letter-spacing: 0.08em;
}
.display-xl-mobile {
  font-family: var(--font-inter-tight);
  font-size: 40px;
  line-height: 1.1;
  font-weight: 700;
  letter-spacing: -0.025em;
}
.display-lg-mobile {
  font-family: var(--font-inter-tight);
  font-size: 36px;
  line-height: 1.1111;
  font-weight: 600;
  letter-spacing: -0.02em;
}
.heading-xl-mobile {
  font-family: var(--font-inter-tight);
  font-size: 32px;
  line-height: 1.125;
  font-weight: 600;
  letter-spacing: -0.02em;
}
.heading-lg-mobile {
  font-family: var(--font-inter-tight);
  font-size: 28px;
  line-height: 1.1429;
  font-weight: 600;
  letter-spacing: -0.015em;
}
.heading-md-mobile {
  font-family: var(--font-inter-tight);
  font-size: 24px;
  line-height: 1.1667;
  font-weight: 600;
  letter-spacing: -0.01em;
}
.heading-sm-mobile {
  font-family: var(--font-inter-tight);
  font-size: 20px;
  line-height: 1.3;
  font-weight: 600;
  letter-spacing: -0.01em;
}
@font-face {
  font-family: "Inter Tight";
  src: url("fonts/InterTight-VariableFont_wght.ttf") format("truetype");
  font-weight: 100 900;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: "Inter";
  src: url("fonts/Inter-VariableFont_opsz_wght.ttf") format("truetype");
  font-weight: 100 900;
  font-style: normal;
  font-display: swap;
}
```

Note: `.overline` in `tokens.css` does not set `text-transform`; the rule "always uppercase" (§7.1) means you add `text-transform: uppercase` (or write the text in capitals) wherever you use it.

### 12.2 Token inventory (machine-readable summary of `tokens.json`)

```yaml
name: I.R.I.S.
themes: [light (default), dark]   # switch with data-theme="dark" on <html>
color:                            # light / dark
  surface-100: "#ffffff / #0c1d1a"
  surface-200: "#e2f3f0 / #142925"
  ink:         "#0c1d1a / #ffffff"
  ink-muted:   "#4a6f68 / #a7c4be"
  accent:      "#0f7663 / #28bda2"
  on-accent:   "#ffffff / #0c1d1a"
  border:      "#638880 / #527a72"
  focus-ring:  "{accent} / {accent}"   # tokens.json defines light as {accent}; tokens.css sets var(--accent) in both themes
  alert:       "#c2410c / #f6865a"
  on-alert:    "#ffffff / #0c1d1a"
  white:       "#ffffff / #3e3e3e"
fonts:
  - { family: "Inter Tight", file: "fonts/InterTight-VariableFont_wght.ttf", weight: "100 900", style: normal }
  - { family: "Inter",       file: "fonts/Inter-VariableFont_opsz_wght.ttf",  weight: "100 900", style: normal }
families:
  inter-tight: "'Inter Tight', system-ui, sans-serif"
  inter:       "'Inter', system-ui, sans-serif"
type:   # name: size / line-height / weight / letter-spacing / family   (fontStyle normal, opticalSize null for all)
  Desktop:
    display-xl: 72px / 1      / 700 / -0.03em  / inter-tight
    display-lg: 56px / 1.0714 / 600 / -0.025em / inter-tight
    heading-xl: 44px / 1.0909 / 600 / -0.02em  / inter-tight
    heading-lg: 36px / 1.1111 / 600 / -0.02em  / inter-tight
    heading-md: 28px / 1.1429 / 600 / -0.015em / inter-tight
    heading-sm: 22px / 1.2727 / 600 / -0.01em  / inter-tight
    heading-xs: 18px / 1.3333 / 600 / -0.005em / inter-tight
    body-lg:    18px / 1.5556 / 400 / 0em      / inter
    body-md:    16px / 1.5    / 400 / 0em      / inter
    body-sm:    14px / 1.4286 / 400 / 0em      / inter
    caption:    12px / 1.3333 / 400 / 0.01em   / inter
    label:      14px / 1.4286 / 500 / 0em      / inter
    button:     16px / 1      / 600 / 0em      / inter
    overline:   12px / 1.3333 / 600 / 0.08em   / inter
  Mobile:   # under 768px
    display-xl-mobile: 40px / 1.1    / 700 / -0.025em / inter-tight
    display-lg-mobile: 36px / 1.1111 / 600 / -0.02em  / inter-tight
    heading-xl-mobile: 32px / 1.125  / 600 / -0.02em  / inter-tight
    heading-lg-mobile: 28px / 1.1429 / 600 / -0.015em / inter-tight
    heading-md-mobile: 24px / 1.1667 / 600 / -0.01em  / inter-tight
    heading-sm-mobile: 20px / 1.3    / 600 / -0.01em  / inter-tight
spacing: [2, 4, 8, 12, 16, 24, 32, 40, 48, 64, 80, 96, 128, 160, 192]   # px, tokens --space-N
radius: { 0: 0px, 2: 2px, 4: 4px, 6: 6px, 8: 8px, 12: 12px, full: 999px }
shadow:
  sm: { light: "0 0 0 1px #0000000f, 0 2px 4px 1px #0000000a", dark: "0 0 0 1px #ffffff1a, 0 2px 4px 1px #00000066" }
  md: { light: "0 0 0 1px #0000000f, 0 4px 12px #00000014",    dark: "0 0 0 1px #ffffff1a, 0 4px 12px #00000080" }
  lg: { light: "0 0 0 1px #0000000f, 0 2px 6px #0000000f, 0 12px 32px #0000001f", dark: "0 0 0 1px #ffffff1f, 0 2px 6px #00000066, 0 12px 32px #00000099" }
components: none   # the system ships tokens only
```

---

## 13. [For Claude Code] Platform mapping notes

These translate the rules above; they add no new values.

- **Web (React / Tailwind / any stack):** import `tokens.css` once. If using Tailwind, map theme keys to the CSS variables (e.g. `colors.accent: 'var(--accent)'`, `spacing['24']: 'var(--space-24)'`, `borderRadius['6']: 'var(--radius-6)'`) and remove/avoid Tailwind's default palette so no off-system colour can be used. Breakpoint for mobile type: 768px.
- **Android caregiver app:** follow the phone's system dark/light setting. Use the light and dark hex values from §6.1 as the two colour schemes. Text ≥ 14px (`body-sm`) — never `caption` in the app. Use `space-16` as the screen side margin. Use the Mobile type group. Screen name "Manage Patient" stays as is.
- **Pitch deck / slides (1920×1080):** `var()` can't be used, so use raw values from the theme you're in. `space-96` outer safe margin; `space-80` title to content; `space-48` content gaps; `space-64` column gaps. `radius-0` for slides. Desktop type group. No emoji.
- **Print / posters:** `space-160` / `space-192` margins; `radius-0`; Desktop type group; include the standard footer line where the product is described.

---

## 14. Source notes (things that read differently between source files)

Kept here unchanged so nothing is lost; resolve with the team before relying on them:

1. **`white` in dark mode.** The README and the token usage say `white` is "literal white that never changes with the theme", but `tokens.json` / `tokens.css` give it `#3e3e3e` under `data-theme="dark"`.
2. **Full-bleed section in dark mode.** README Colour rules: dark-mode version uses `surface-200` with **`accent` headlines**. The `white` token usage: dark-mode version uses `surface-200` with **`ink` text**. (Compatible reading: `accent` for headlines, `ink` for body text.)
3. **Examples rewritten to follow §1A (team-approved).** The original brand book used "One button. Six jobs. Zero screens." as the team-voice example (now "One button does six jobs, and there's no screen.") and "FEATURE 1 · RECOGNISE LOVED ONES" as the overline example (now "RECOGNISE LOVED ONES"). "Calm tech" and "warm and quiet" remain as brand descriptions for designers only; keep "quiet" out of shipped copy (§1A #8).
4. **`focus-ring` dark value.** `tokens.json` defines only a light value (`{accent}`); `tokens.css` sets `var(--accent)` in both themes, so it resolves to `#0f7663` light and `#28bda2` dark.

---

## 15. System metadata

| Field | Value |
| --- | --- |
| System name | I.R.I.S. |
| Namespace | none |
| Ships | tokens only (no components, no libraries, no asset groups, no logo files yet) |
| Files | `README.md`, `api/tokens.md`, `tokens.css`, `tokens.json`, `manifest.json`, `design-system.json`, `fonts/Inter-VariableFont_opsz_wght.ttf`, `fonts/InterTight-VariableFont_wght.ttf` |
| Token counts | Surfaces 2 · Text 2 · Fills 2 · Borders 1 · Palette/brand 4 · Type 20 styles, 2 families, 2 font files · Spacing 15 · Radius 7 · Shadow 3 |
| Created | 2026-12-10T15:21:29Z |
| Last change | 2026-12-10T17:05:00Z by Team I.R.I.S. — "Added dark theme, semantic colour tokens, mobile type sizes; renamed system and font families" |
