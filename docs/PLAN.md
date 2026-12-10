# I.R.I.S. website — build plan

Status: **agreed with the team on 2026-12-11.** Source documents: [`IRIS_spec_v2026-11-12.md`](IRIS_spec_v2026-11-12.md) (product facts) and [`finalized_iris_design.md`](finalized_iris_design.md) (all visual rules, copy rules and banned patterns). If this plan and the design file disagree, the design file wins, except where a decision below says otherwise.

---

## 1. Purpose

A minimal, single-page landing site that introduces and pitches I.R.I.S. to:

- investors and incubators (e.g. NIC Sialkot): **get in touch** form
- families and caregivers: **join the waitlist**
- university, press and others: the same **get in touch** form
- later, everyone: **download the Android app (APK)**, disabled until the Phase 1 release

It is **not** a demo. No interactive One Button demo, no sound, no scene or story structure.

## 2. Decisions

| Topic | Decision |
| --- | --- |
| Structure | One page, landing-page style, sections in §4 |
| Framework | Vite + React + TypeScript, **prerendered to static HTML** at build time (SEO and link previews) |
| Styling | Tailwind CSS v4, theme mapped **only** to the design tokens (default palette, spacing and radius scales removed) |
| Smooth scroll | Lenis (turned off under `prefers-reduced-motion`) |
| Animation | CSS + Motion + GSAP + Lenis, each with one job (§5). **Hero entrance on load + interaction states only; nothing animates on scroll** |
| Sound | None in v1 (the design's sound gate is deliberately skipped) |
| Theme | Follows the visitor's OS setting, with a light/dark toggle in the nav, remembered per visitor |
| Imagery | Logo + team photos only. Everything else is typography, flat surfaces and simple line diagrams |
| Stats | Researched from primary sources (WHO etc.), each linked on the page, **verified by the team before launch** |
| Roadmap | Phases with status, no exact dates |
| Backend | Supabase: form submissions stored in Postgres, one Edge Function, email alert via Resend |
| Forms | One "Get in touch" form with an "I am a…" choice + a one-field caregiver waitlist |
| Spam | Cloudflare Turnstile, verified server-side + honeypot field |
| Analytics | Cloudflare Web Analytics (cookieless, no consent banner needed) |
| Hosting | Cloudflare Workers (static assets), **Git integration**: every push to `main` builds and goes live at https://iris-fyp.manageprojectiris.workers.dev |
| Domain | Free `*.workers.dev` subdomain for now; custom domain later with no code changes |
| Repo | Private GitHub repo `iris-fyp` (website only) |
| CI | GitHub Actions: typecheck, lint, build, design-rule lint, accessibility check. It reports but does **not** block deploys (Cloudflare deploys on push), so every check also runs locally before each push |

### About GSAP

GSAP isn't heavy by itself (core is about 25 KB gzipped). It feels heavy when it drives scroll-scrubbed effects, and those are banned here anyway. We keep it, limited to one job (the hero entrance timeline), so it stays light.

## 3. Brand and content rules (from the design file, enforced)

- Only semantic tokens (`surface-100/200`, `ink`, `ink-muted`, `accent`, `on-accent`, `border`, `focus-ring`, `alert`, `on-alert`). No raw hex in components, no gradients, no purple, no cream.
- Inter Tight for headings, Inter for everything else (Fontsource variable). `display-xl` once (hero). Mobile type twins under 768px via `clamp()`.
- Spacing only from the 15 `space-` steps. Radius: sections 0, controls 6, small cards 8, large cards 12. No round buttons (the One Button exception doesn't apply, because there's no demo).
- Full-bleed `accent` section at most once or twice, light mode only; in dark mode it becomes `surface-200` with `accent` headline.
- All 20 banned patterns (§1A of the design file) are forbidden: no arrows on buttons, no dot separators, at most one overline per section, no three-icon-card grid, no hero pills, no numbered sections, no pulsing dots, no glows, no left-border accents, no scroll fade-ins, no made-up stats, no "quiet / calm / seamless / effortless / real", no two-word fragment stacks.
- Copy: "the wearer" / "a person living with dementia", never "patient", "sufferer" or "victim". Benefits are **aims**. Never "first / only / revolutionary". Targets labelled **Target**. "I.R.I.S." with full stops in running text.
- Footer on every view: **"Assistive prototype, not a medical device."**
- Icons: Lucide, outline, one stroke weight, 20 or 24px, `accent` or `ink`.

## 4. Page sections

| # | Section | Content |
| --- | --- | --- |
| — | Nav (sticky) | Logo (light/dark SVG), anchor links, theme toggle, "Get in touch" button. Mobile menu |
| 1 | Hero | Headline (plain description): *"Smart glasses built to help people living with dementia recognise family and get through the day."* Subline: glasses, one button, no screen; built at UMT Iqbal Campus, Sialkot. Buttons: "Get in touch", "Join the waitlist" |
| 2 | The problem | What families face, in plain words + 2–3 cited statistics (source links) |
| 3 | How it works | Static line diagram: glasses (camera, button, bone-conduction speaker) to the wearer's phone (on-device processing) to caregiver phones. Note: core help works without internet |
| 4 | Six features | Recognise loved ones, medication reminders, daily diet, guide home, scenes and text, geofencing. Each with a status badge (Works today / In progress / Planned) from the design's status table. Laid out as a list or table, **not** a three-up icon grid |
| 5 | Privacy and safety | Face data stays on the wearer's phone, consent before enrolment, acknowledgement not ingestion, OCR not for dosage, location supports supervision, "I'm not sure" instead of guessing |
| 6 | Why I.R.I.S. | Honest differentiation from prior work: low-cost, phone-based, internet-independent core, Urdu output, full caregiver workflow, measured results. No "first" claims |
| 7 | Roadmap | Phase 1 software (in progress), Phase 2 hardware (8th semester), final defence; status badges, no dates |
| 8 | Team | Muizz Usman (Founder); Reyan Shehzad, Daniyal Shams, Tahir Tayyab (Co-founders): photo, title, LinkedIn. Supervisor: Muhammad Junaid. Co-supervisor: Maryum Faqir Hussain. UMT Iqbal Campus, Sialkot |
| 9 | Android app + waitlist | The one full-bleed `accent` band: "The Android app arrives with the Phase 1 release", **Planned** badge, disabled download, waitlist email field |
| 10 | Get in touch | Form: I am a… (investor, incubator, university, press, family/caregiver, other), name, organisation (optional), email, message. Turnstile. Short privacy notice |
| — | Footer | Logo, anchor links, LinkedIn links, standard disclaimer line, © 2026 Team I.R.I.S. |

All copy lives in `src/content/*.ts`, so text, team and statuses can be edited in one place without touching components.

## 5. Motion plan

| Tool | Job | Timing |
| --- | --- | --- |
| CSS / Tailwind | Hover, press, focus, link underline, theme colour change | ~150ms, ease-out in / ease-in out |
| Motion (`LazyMotion` + `domAnimation`) | Mobile menu open/close, form state changes (sending, success, error), nav background on scroll | ~250ms |
| GSAP (core only, no plugins) | Hero entrance timeline on page load: headline, subline, buttons in sequence (opacity + small rise) | 400–600ms total |
| Lenis | Smooth scroll and smooth anchor-link scrolling | — |

Rules: nothing flashes, shakes or bounces; no spring overshoot. Under `prefers-reduced-motion: reduce`, Lenis is off, GSAP and Motion cut to instant or fade-only. Content is fully visible if JavaScript fails (prerendered HTML, the hero animation only *enhances*).

## 6. Architecture

```
GitHub (private: iris-fyp)  --push main-->  Cloudflare Pages (build: npm run build, out: dist/)
                                               |  static, prerendered HTML + hashed assets
Visitor browser  ---------------------------->  iris-fyp.pages.dev
   | form submit (JSON + Turnstile token)
   v
Supabase Edge Function  `submit`
   1. CORS: only the site's origins
   2. verify Turnstile token with Cloudflare
   3. validate input (zod), drop honeypot hits, basic rate limit per IP hash
   4. insert with service role  -->  Postgres: inquiries | waitlist  (RLS on, no public policies)
   5. email the team via Resend (inquiries; daily-style digest not needed at this scale)
```

The browser never talks to the database directly, and no Supabase key is in the frontend: only the Edge Function URL and the Turnstile site key.

### Database

```sql
create type inquiry_kind as enum ('investor','incubator','university','press','caregiver','other');

create table inquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  kind inquiry_kind not null,
  name text not null check (char_length(name) between 1 and 120),
  organisation text check (char_length(organisation) <= 160),
  email text not null check (char_length(email) <= 254),
  message text not null check (char_length(message) between 1 and 4000),
  handled boolean not null default false
);

create table waitlist (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  email text not null unique check (char_length(email) <= 254)
);

alter table inquiries enable row level security;
alter table waitlist  enable row level security;
-- no policies: only the Edge Function (service role) can read or write
```

Schema lives in `supabase/migrations/`, the function in `supabase/functions/submit/`, so both are versioned in git.

### Secrets and config (never committed)

| Where | Name |
| --- | --- |
| Cloudflare Pages env | `VITE_SUBMIT_URL`, `VITE_TURNSTILE_SITE_KEY`, `VITE_SITE_URL` |
| Supabase function secrets | `TURNSTILE_SECRET_KEY`, `RESEND_API_KEY`, `NOTIFY_EMAIL`, `ALLOWED_ORIGINS` |

`.env.example` is committed with names only. `.env*` is git-ignored.

## 7. Production readiness

**Performance budget:** Lighthouse ≥ 95 in all four categories on mobile; JS ≤ 120 KB gzipped; LCP < 2s on 4G. Fonts self-hosted (Fontsource), Latin subset, preloaded. Team photos resized and served as AVIF/WebP with explicit width/height (no layout shift).

**SEO and sharing:** prerendered HTML, title and description, canonical URL, Open Graph + Twitter card image (1200×630, built from the tokens), favicon set from the logo, `sitemap.xml`, `robots.txt`, JSON-LD (`Organization` + `WebSite`).

**Security headers** (Cloudflare `_headers` file): Content-Security-Policy (self + Turnstile + Supabase function + Cloudflare analytics), HSTS, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (camera, mic, geolocation off), `frame-ancestors 'none'`. Long cache for hashed assets, no-cache for HTML.

**Accessibility (WCAG 2 AA, both themes):** semantic landmarks, skip link, one `h1`, no skipped heading levels, 2px focus ring with 2px offset, labelled form fields with inline errors, colour never the only signal, alt text on every photo, reduced-motion support, keyboard-usable mobile menu.

**Privacy:** short notice next to each form (what is stored, why, how to ask for deletion). Cookieless analytics. No third-party trackers.

**Quality gates (run locally before every push, and in CI):**
- `tsc --noEmit`, ESLint, Prettier check, `vite build`
- design lint script: fails on raw hex outside `tokens.css`, on banned words ("patient", "quiet", "calm", "seamless", "effortless", "revolutionary", "real"), and on arrow glyphs in buttons
- axe accessibility scan of the built page (Playwright), light and dark
- Lighthouse CI on the built page

## 8. Repository layout

```
iris-fyp/
  docs/          PLAN.md, spec, design file, later FYP documents
  Assets/        source logo + team photos (originals)
  public/        favicon, og image, robots.txt, sitemap.xml, _headers
  src/
    styles/      tokens.css (verbatim from design file), index.css (Tailwind + base)
    content/     site.ts, features.ts, team.ts, roadmap.ts, stats.ts
    components/  Nav, Hero, Problem, HowItWorks, Features, Privacy, Why, Roadmap, Team, AppBand, Contact, Footer, StatusBadge, ThemeToggle
    lib/         lenis.ts, motion.ts, submit.ts
    main.tsx, App.tsx, entry-server.tsx (prerender)
  supabase/      migrations/, functions/submit/
  scripts/       prerender.ts, design-lint.ts
  .github/workflows/ci.yml
```

## 9. Task list (each task ends with: checks pass, commit, push to `main`, live on Cloudflare)

| # | Task | Done when |
| --- | --- | --- |
| 0 | Repo + scaffold: git, private GitHub repo, Vite/React/TS, Tailwind v4, first deploy | "Hello I.R.I.S." page live on `*.pages.dev` |
| 1 | Design foundation: tokens.css, Tailwind theme mapped to tokens only, fonts, base styles, theme toggle, focus ring | Type and colour specimen renders in both themes |
| 2 | Layout shell: Nav (+ mobile menu), Footer, Lenis, Motion, skip link | Anchor navigation works, reduced-motion respected |
| 3 | Hero + Problem (research and cite stats) | Hero entrance plays once; stats carry source links |
| 4 | How it works diagram + Six features with status badges | Diagram readable on mobile and in dark mode |
| 5 | Privacy and safety, Why I.R.I.S., Roadmap | Copy passes the design lint |
| 6 | Team (optimised photos, LinkedIn links, supervisors) | No layout shift; alt text present |
| 7 | App band + waitlist UI + Get in touch form UI (client validation, states) | Forms work against a mock |
| 8 | Supabase: migrations, Edge Function, Turnstile, Resend, wire forms | A test inquiry lands in the table and the email arrives |
| 9 | SEO, prerender, OG image, favicon, sitemap, robots, JSON-LD, `_headers`, Web Analytics | Link preview shows on WhatsApp/LinkedIn; headers verified |
| 10 | CI workflow, axe + Lighthouse, final pre-flight against the design checklist | All gates green; launch |

After launch: the **FYP documents** (planned separately).

## 10. What the team needs to do (cannot be done for you)

1. **GitHub CLI:** install and log in once (`winget install GitHub.cli`, then `gh auth login`) so the repo can be created and pushed.
2. **Cloudflare:** Workers & Pages → Create → Pages → Connect to Git → pick `iris-fyp` (this grants Cloudflare access to the repo). Build command `npm run build`, output `dist`. Turn on Web Analytics. Create a Turnstile widget for the site and keep its keys.
3. **Supabase:** create a free project (region close to Pakistan, e.g. Mumbai or Singapore). Keep the project ref. Function secrets are set by you in the dashboard or CLI.
4. **Resend:** sign up with the email that should receive alerts; create an API key.
5. **Verify** the researched statistics before launch.

## 11. Open items

- Custom domain (later).
- Real APK link when Phase 1 ships (GitHub Releases or Supabase Storage), plus in-app version check from the spec.
- Prototype and app photos when available (design rules: no HUD, no superseded hardware, consent only).
- Sending email to the whole team needs a verified domain in Resend; until then alerts go to one inbox.
