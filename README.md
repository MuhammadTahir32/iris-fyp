# I.R.I.S. website

The pitch site for **I.R.I.S. (Identity Recognition & Interactive System)**, assistive smart glasses for people living with dementia. A final year project at UMT Iqbal Campus, Sialkot.

**Live:** https://iris-fyp.manageprojectiris.workers.dev

- Product facts: [`docs/IRIS_spec_v2026-11-12.md`](docs/IRIS_spec_v2026-11-12.md)
- Every visual and copy rule: [`docs/finalized_iris_design.md`](docs/finalized_iris_design.md)
- Build plan and decisions: [`docs/PLAN.md`](docs/PLAN.md)

## Stack

| Part | Choice |
| --- | --- |
| Page | React 19 + TypeScript, Vite, prerendered to static HTML at build time |
| Styling | Tailwind CSS v4, mapped only to the design tokens (`src/styles/tokens.css`) |
| Motion | CSS (hover, press, hero text entrance), Motion (menu, form states), Lenis (smooth scroll); all off under reduced motion except the hero video |
| Forms | Supabase Edge Function `submit` → Postgres tables `inquiries` and `waitlist`, email alerts via Resend, Cloudflare Turnstile against spam |
| Hosting | Cloudflare Workers static assets (`wrangler.jsonc`), deployed on every push to `redesign` (the production branch) |
| Analytics | Cloudflare Web Analytics (no cookies) |

## Run it

Needs Node 22 or later.

```bash
npm install
npm run dev          # http://localhost:5173 (forms are mocked)
npm run build        # dist/, prerendered, with _headers, sitemap.xml, robots.txt
npm run preview      # serve dist/ at http://localhost:4173
```

## Change the content

All copy lives in `src/content/`: one file per section (`problem.ts`, `features.ts`, `team.ts`, `roadmap.ts` …). Edit the text there, not in the components.

- **Feature or roadmap status:** set `status` to `"works"`, `"in-progress"`, `"partly"` or `"planned"` in `features.ts` / `roadmap.ts`.
- **Team photos:** put the original in `Assets/team photos/<Full Name>.jpg`, measure the face with `scripts/measure-faces.py` (setup in its header; writes `faces.json`), then `npm run images:team`. Every photo is cropped to the same framing, so heads match in size and eye line; `"framing": "original"` in `faces.json` keeps the automatic crop for one photo (Muizz's, by choice).
- **Hero video:** replace `Assets/videos/iris-hero-eye-v2-loop.webm` and run `npm run video:hero` (needs ffmpeg). It writes the laptop cut and the phone band to `src/assets/hero/`, with their edges faded into the page colour.
- **Icons and the link-preview image:** `npm run images:brand` (built from the logo and the brand fonts).
- **Statistics:** every figure needs a source the team has checked (design file §3.1).

## Checks

```bash
npm run check        # everything below except Lighthouse
npm run typecheck
npm run lint         # oxlint
npm run format:check # Prettier (npm run format to fix)
npm run lint:design  # design-file rules: tokens only, banned words, no emoji/arrows, display-xl once …
npm run test:a11y    # axe WCAG 2.2 AA, light + dark, desktop + phone (after a build)
npm run test:lighthouse
```

GitHub Actions runs all of them on every push and pull request (`.github/workflows/ci.yml`). Cloudflare deploys `redesign` regardless, so run `npm run check` before pushing.

## Credits

The emoji in the app section are [Fluent Emoji](https://github.com/microsoft/fluentui-emoji) (3D style) by
Microsoft, under the MIT licence, converted to 96 px WebP in `public/emoji/`.

## Deploy

Push to `redesign` (the production branch; `main` is updated by the team when they choose). Cloudflare Workers Builds runs `npm run build` and `npx wrangler deploy`; the site is live a minute or two later.

Caching: the page is sent with `Cache-Control: no-cache` (checked on every visit) and the hashed files in
`/assets/` are cached for a year (their names change with each build). A tab that skipped that check (Back/Forward,
a tab woken from sleep, or one left open since before a push) still shows the old build, so `src/lib/fresh.ts`
compares the page's build stamp (`<meta name="iris-build">`, written by `scripts/prerender.mjs`) with the live one
five seconds after load, on Back/Forward and after five minutes away, and reloads if a newer deploy is live. It
never reloads while someone is typing or has text in a field, and only once the new page's stylesheet and
scripts load. If you still see an old version, check the push actually deployed (Cloudflare dashboard, Workers
Builds) before suspecting the browser.

Misses: a request that matches no file goes to `worker/index.js`, which answers a 404 with `Cache-Control:
no-store`. Before it, `_headers` gave 404s under `/assets/` the one-year cache too, so a stylesheet missed during
a deploy stayed broken in that browser (the unstyled page seen on teamiris.dev on 2026-12-14). If a page ever
shows without styles, a hard reload (Ctrl+Shift+R) clears it.

Public build settings are in `.env.production` (site URL, form endpoint, Turnstile site key, analytics token; none are secret).

## Backend (Supabase)

- Schema: `supabase/migrations/`. The project revokes default table privileges, so new tables need explicit grants to `service_role`.
- Function: `supabase/functions/submit/index.ts`. Deploy with `npx supabase functions deploy submit --no-verify-jwt`.
- Secrets (Supabase dashboard → Edge Functions → Secrets): `TURNSTILE_SECRET_KEY`, `RESEND_API_KEY`, `NOTIFY_EMAIL`, `ALLOWED_ORIGINS` (comma-separated site origins), `IP_SALT`.
- New submissions arrive by email and in **Table Editor → inquiries / waitlist**.

If the site moves to a custom domain: update `VITE_SITE_URL` in `.env.production`, add the domain to `ALLOWED_ORIGINS` and to the Turnstile widget's hostnames.

---

Assistive prototype, not a medical device.
