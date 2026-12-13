# I.R.I.S. website — working notes for Claude

Pitch site for I.R.I.S., assistive smart glasses for people living with dementia (FYP, UMT Iqbal Campus, Sialkot).
Contributors: Tahir Tayyab (repo owner) and Muizz Usman (founder). Both work with Claude; this file is shared.

## Read before changing anything

- `docs/finalized_iris_design.md`: every visual and copy rule (tokens, type, banned patterns, wording). Wins over everything except the approved exceptions.
- `docs/REDESIGN_PLAN.md`: current plan; §3 lists the approved design-system exceptions and the files each is limited to.
- `docs/IRIS_spec_v2026-11-12.md`: product facts. Don't invent features, statuses or figures.
- `docs/PLAN.md`: original build plan (stack, backend, forms). `REDESIGN_PLAN.md` wins where they differ.
- `README.md`: commands, content editing, backend and deploy notes.

## Branches and deploys

- **`redesign` is the production branch.** Cloudflare Workers Builds deploys every push to it to
  https://iris-fyp.manageprojectiris.workers.dev within a minute or two. There is no staging and no PR gate.
- Work on a local `redesign` branch and push directly to `origin/redesign`. Always `git pull --rebase` first
  (history is linear; Tahir and Muizz both push).
- **Leave `main` alone.** It is updated by the team when they choose, not after each push.
- CI (`.github/workflows/ci.yml`) runs on every push but does not block the deploy, so checks happen before pushing.

## Before every push

1. `npm run check` (typecheck, oxlint, Prettier, design lint, build with prerender, axe a11y). All must pass.
2. For anything visible: look at it in the browser preview (`.claude/launch.json`: `iris-dev` on 5173, `iris-preview`
   on 4173 after a build), light and dark, desktop and phone width, and with reduced motion where motion changed.
3. Only then push. Never push failing checks to `redesign`: it is the live site.

## Rules of the house

- Copy lives in `src/content/*.ts`, not in components.
- Tailwind is mapped to the tokens in `src/styles/tokens.css` only: no raw hex, no default palette.
- **Design-rule exceptions need Muizz's approval.** If a change would break a rule in `finalized_iris_design.md`
  (new colour, glow, gradient, motion, banned pattern or word), stop and ask. Once approved, record it in
  `REDESIGN_PLAN.md` §3 and allow it in `scripts/design-lint.mjs` for those files only.
- Every statistic needs a checked source. Feature/roadmap statuses come from the spec.
- Everything must still work with `prefers-reduced-motion: reduce` and without JavaScript (prerendered HTML).
- `.env.production` holds public build settings only. Secrets live in Supabase function secrets, never in the repo.
- New Supabase tables need explicit grants to `service_role` (see `supabase/migrations/`).

## Commits

Match the existing style: subject `Area: what changed` in plain words (e.g. `Problem section: big centred figures
and a one-row crowd`), then a body that explains what a visitor now sees and why, wrapped at ~75 characters.
One area per commit. When docs describe something the change touches (plan, audit, README), update them in the
same commit.
