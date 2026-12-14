# I.R.I.S. website: redesign audit (R12)

Date: 2026-12-13. Branch `redesign` (live at https://iris-fyp.manageprojectiris.workers.dev), 18 commits ahead
of `main`. Checks the finished redesign against `prompt_to_use.md`, [`REDESIGN_PLAN.md`](REDESIGN_PLAN.md) and
[`finalized_iris_design.md`](finalized_iris_design.md).

## 1. The brief, item by item

| Brief | Delivered | Where |
| --- | --- | --- |
| Use the whole window at every scale; no centred 4:3 column; nav and footer too | Fluid container, no max width; gutter 16 px (phone) → 96 px (large monitor); fluid type. Measured below (§2). | R0, `index.css` `page-x` |
| Sections one screen tall | Every section fills the screen under the nav (100svh − 64 px) and grows with its content. The Why video is capped on portrait phones so its chat isn't cropped. | `screen-section` |
| Hero: darkness, minimal matrix-style "hey IRIS!" button, eye opens, eye is the whole hero background, follows the cursor, misty Blade Runner feel | Gate on every visit (typed label, faint code rain, Skip intro), GSAP eye-open, Three.js eye with mist, follows mouse/finger, blinks, always dark. Reduced motion: still eye, no rain. **Replaced 2026-12-13** by the team's looping eye video behind the hero text (a band above it on phones and tablets); no gate. | R2, `Hero.tsx` |
| Problem page: crowd in the lower half, the three figures above changing on scroll | Pinned section, figure per scroll third with count-up, Open Peeps crowd (14 self-hosted figures, joke variants removed) with recognition moments. | R3 |
| How it works | Three numbered step cards on a connecting line, hover lift. | R4 |
| Six features: 3D iris at the centre, features circling, click reveals details | Same eye at the centre of a tilted ring; selection turns the ring and the eye, detail card with status, description, what the wearer hears, offline note, linked features. No energy bars. | R5  **Replaced 2026-12-13** by stacked display cards in six hues: one rises, straightens and lights up in turn; hover, focus or tap takes over. |
| Privacy: contained cards, "will not claim" in alert orange | 2×2 cards; panel with orange outline, shield and bullets, ink text. **Since 2026-12-13** the panel is filled with `alert`, with `on-alert` text. | R6 |
| Why I.R.I.S.: the `why_iris` video, no sound, optimised, looping; remove "What we will measure" and "Related work" | **Replaced on 2026-12-13 by the team's `iris_mac.html` scene**: the desk photo with a chat playing on the laptop screen, looping every 10 s, filling the same frame (laptop centred, whole chat visible on phones). Photo 16–60 KB (AVIF/WebP, three sizes) instead of a 600 KB video. Pause button, plays only on screen, reduced motion shows the finished chat. Blocks removed. | R7, `why-scene` |
| Roadmap pinned notes | Tilted pinned notes, drifting dashed path through the pins, in-progress on the teal tint. | R8 |
| Team lanyards; supervisors hang like the others | Six equal badges with spring physics, drag/pull/flip, keyboard, phone carousel; supervisors use a silhouette until photos arrive. | R9 |
| Merge Android app and Get in touch around the question tool | One section: app block + branching question flow (waitlist: email only; others: name, organisation, email, message, summary). **Since 2026-12-14** the waitlist is in the footer and the flow is for messages only. Later that day the section became one two-panel card: title, lead, three "what happens next" steps and email/Linktree on the left in an even split, the flow on the right with prompts fitted to who's writing. | R10 |
| Footer with meaningful content | Logo + one line, founders on LinkedIn, GitHub repo, UMT Sialkot, standard line, copyright. **Since 2026-12-14** minimal: logo + one line, plain links to the Linktree, GitHub and UMT Sialkot, standard line, copyright (LinkedIns live on the team badges). **Later that day** redesigned around the ember footer CTA brief: a dark footer with the Android app waitlist on top, teal pixel light (light rising from the bottom and fading out, button, confirmation), then two rows with no rules: logo, line and links; standard line and © year. The GitHub link was removed the same day. | R11 |
| Take only the visual/functional parts; use the I.R.I.S. design system | All reference components adapted into `src/components/ui/` with I.R.I.S. tokens; dropped their gradients, purple/blue themes, Comic Sans, fake QR codes, energy bars, emoji. | all |
| Grill before acting | Seven question rounds, decisions recorded in the plan. | `REDESIGN_PLAN.md` |

## 2. Layout at different screen sizes and Windows scaling

Measured with Playwright on the built site (section heights in screens; content = width inside the gutters).

| Size (CSS px) | Gutter | Content width | Nav / footer span | Sideways scroll |
| --- | --- | --- | --- | --- |
| 1920 × 1080 (1920 screen, 100 %) | 73 px | 1775 px (92 %) | full width | none |
| 1536 × 864 (1920 screen, 125 %) | 59 px | 1419 px (92 %) | full width | none |
| 1280 × 720 (1920 screen, 150 %) | 49 px | 1182 px (92 %) | full width | none |
| 1366 × 768 | 52 px | 1261 px | full width | none |
| 2560 × 1440 | 96 px | 2368 px | full width | none |
| 768 × 1024 (tablet) | 30 px | 707 px | full width | none |
| 375 × 812 (phone) | 16 px | 343 px | full width | none |

The page keeps the same proportions at 100, 125 and 150 % scaling. Before the redesign the content sat in a
1152 px column, which left about 384 px empty on each side of a 1920 px screen at 100 %.

On phones the hero now fits its headline, line and both buttons on the first screen at 375, 390 and 414 px wide;
a 360 × 740 phone needs a short scroll.

## 3. Design system

- `npm run lint:design` now also enforces the approved exceptions (§3 of the plan): alert orange only in errors,
  the status badge, the "will not claim" panel and the supervisors' badges; tilted elements only in the roadmap.
  Gradients, blur and ping/pulse/bounce animations are rejected everywhere. Each rule was tested
  with a deliberately bad file.
- Tokens only (no raw hex outside the token file), Inter Tight + Inter, banned wording, one `display-xl`, the
  standard footer line: all pass (52 files).
- Every motion effect has a reduced-motion version (crowd, feature cards (no self-running turns), video → poster and
  play button, roadmap path, lanyards snap, step transitions). The one approved exception is the hero video,
  which keeps playing (plan §3).

## 4. Accessibility

`npm run test:a11y` (axe, WCAG 2.0/2.1/2.2 A and AA + best practice), light and dark, desktop and phone:

- the whole page (one `h1`, no skipped heading levels);
- the six feature cards with one raised by keyboard (the orbit until 2026-12-13);
- the lanyard rail with a badge flipped;
- the contact flow walked to its summary (nothing is sent);
- no sideways scrolling at either width.

All 20 checks pass. The extra checks found and fixed during the redesign: badge names missing their printed
text, a LinkedIn link below the 24 px touch-target size, and an invalid definition list in the contact summary.

## 5. Performance and delivery

| Lighthouse | Performance | Accessibility | Best practices | SEO |
| --- | --- | --- | --- | --- |
| Live site, mobile (2 runs) | 98, 100 | 100 | 100 | 100 |
| Live site, desktop (2 runs) | 100, 100 | 100 | 100 | 100 |
| Local build, mobile (3 runs) | 99, 100, 100 | 100 | 96* | 100 |

\* Locally the analytics beacon is refused by CORS on `localhost`; on the live domain it works (100).

After the hero video replaced the gate (2026-12-13), the local build on mobile scores 94, 95 and 98 for
performance (the rest unchanged). The largest paint is now the video's first frame, 2.5–2.7 s on Lighthouse's
throttled phone; the 3D eye had been loaded only after the gate, so it never counted.

- First download: 114 KB gzip (budget 120 KB). Loaded separately when needed: the lanyard rail and the
  question flow; the hero video streams in alongside the page (1.4 MB on laptops, 0.7 MB on phones); the Why photo loads lazily (16–60 KB).
- Layout shift ≤ 0.01. Live LCP 1.5 s on throttled mobile, 0.5–0.7 s on desktop.
- Live smoke test: security headers (CSP with hashed inline script, HSTS, nosniff, frame DENY, referrer and
  permissions policies), `robots.txt`, `sitemap.xml`, OG image, favicon and manifest serve correctly, unknown
  paths return 404, and the submit function accepts the live origin (CORS preflight 204). (The video's Safari
  range fix from this audit was retired with the video on 2026-12-13.)
- GitHub CI passes on every push to `redesign`.

## 6. For the team to check or provide

1. **Send one real waitlist sign-up and one real message on the live site** and confirm both emails arrive.
   The automated tests stop before Send so they never email you.
2. **Copy I wrote** that the team should approve: the How it works card descriptions, the feature short labels
   and "Works with" links (`src/content/features.ts`), the video transcript (`src/content/why.ts`), the badge
   printing (`src/content/team.ts`) and the question-flow wording (`src/content/contact.ts`).
3. **Supervisor photos and LinkedIn URLs**: add photos to `Assets/team photos/` and run `npm run images:team`.
4. **WHO figures and feature statuses**: confirm they are current before showing the site to NIC Sialkot.
5. **After the merge**: in Cloudflare (Workers → iris-fyp → Settings → Build), set the production branch back to
   `main`, or keep `redesign`; either works once they match. The second, log-less failing build status on each
   push can be switched off under Build → Branch control (non-production branch builds).
