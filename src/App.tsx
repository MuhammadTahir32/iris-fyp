import { Logo } from "./components/Logo";
import { StatusBadge, type Status } from "./components/StatusBadge";
import { ThemeToggle } from "./components/ThemeToggle";

// Temporary design specimen (task 1). Replaced by the real page sections from task 2 on.

const COLOURS = [
  ["surface-100", "bg-surface-100"],
  ["surface-200", "bg-surface-200"],
  ["ink", "bg-ink"],
  ["ink-muted", "bg-ink-muted"],
  ["accent", "bg-accent"],
  ["on-accent", "bg-on-accent"],
  ["border", "bg-border"],
  ["alert", "bg-alert"],
  ["on-alert", "bg-on-alert"],
] as const;

const TYPE = [
  ["display-xl", "Smart glasses for families"],
  ["display-lg", "Display large"],
  ["heading-xl", "Heading extra large"],
  ["heading-lg", "Heading large"],
  ["heading-md", "Heading medium"],
  ["heading-sm", "Heading small"],
  ["heading-xs", "Heading extra small"],
  ["body-lg", "Lead text under a heading, in Inter at 18px."],
  ["body-md", "Default paragraph text, in Inter at 16px."],
  ["body-sm", "Secondary text in cards and tables."],
  ["label", "Form label"],
  ["button", "Button text"],
  ["caption", "Caption or timestamp"],
  ["overline", "Recognise loved ones"],
] as const;

const SPACES = [2, 4, 8, 12, 16, 24, 32, 40, 48, 64, 80, 96, 128, 160, 192];
const STATUSES: Status[] = ["works", "in-progress", "partly", "planned", "problem"];

export default function App() {
  return (
    <main className="mx-auto max-w-5xl px-16 py-48 md:px-48 md:py-96">
      <header className="flex items-center justify-between gap-16">
        <Logo width={160} />
        <ThemeToggle />
      </header>

      <section className="mt-64" aria-labelledby="type">
        <h2 id="type" className="heading-lg">Type</h2>
        <div className="mt-24 flex flex-col gap-16">
          {TYPE.map(([cls, sample]) => (
            <div key={cls} className="flex flex-col gap-4 border-t border-border pt-16 md:flex-row md:items-baseline md:gap-24">
              <span className="caption w-128 shrink-0 text-ink-muted">{cls}</span>
              <span className={cls}>{sample}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-64" aria-labelledby="colour">
        <h2 id="colour" className="heading-lg">Colour</h2>
        <ul className="mt-24 grid grid-cols-2 gap-16 md:grid-cols-3">
          {COLOURS.map(([name, cls]) => (
            <li key={name} className="flex items-center gap-12">
              <span className={`block size-40 rounded-6 border border-border ${cls}`} aria-hidden="true" />
              <span className="body-sm">{name}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-64" aria-labelledby="status">
        <h2 id="status" className="heading-lg">Status</h2>
        <div className="mt-24 flex flex-wrap gap-12">
          {STATUSES.map((s) => (
            <StatusBadge key={s} status={s} />
          ))}
        </div>
      </section>

      <section className="mt-64" aria-labelledby="controls">
        <h2 id="controls" className="heading-lg">Controls</h2>
        <div className="mt-24 flex flex-wrap items-center gap-16">
          <button type="button" className="button cursor-pointer rounded-6 bg-accent px-24 py-12 text-on-accent transition-opacity duration-150 ease-out hover:opacity-90">
            Get in touch
          </button>
          <button type="button" className="button cursor-pointer rounded-6 border border-border px-24 py-12 text-ink transition-colors duration-150 ease-out hover:bg-surface-200">
            Join the waitlist
          </button>
          <a href="#type" className="label underline underline-offset-4">A text link</a>
        </div>
        <div className="mt-32 grid gap-24 md:grid-cols-2">
          <div className="rounded-8 bg-surface-200 p-24">
            <h3 className="heading-sm">Small card</h3>
            <p className="body-sm mt-8">surface-200, radius-8, flat (no shadow).</p>
          </div>
          <div className="rounded-12 bg-surface-100 p-32 shadow-md">
            <h3 className="heading-sm">Popover style</h3>
            <p className="body-sm mt-8">radius-12 with shadow-md.</p>
          </div>
        </div>
      </section>

      <section className="mt-64" aria-labelledby="space">
        <h2 id="space" className="heading-lg">Space</h2>
        <div className="mt-24 flex flex-col gap-8">
          {SPACES.map((n) => (
            <div key={n} className="flex items-center gap-16">
              <span className="caption w-40 text-ink-muted">{n}</span>
              <span className="block h-8 bg-accent" style={{ width: `var(--space-${n})` }} aria-hidden="true" />
            </div>
          ))}
        </div>
      </section>

      <section className="mt-64 bg-accent px-24 py-48 text-on-accent dark:bg-surface-200 dark:text-ink md:px-48">
        <h2 className="heading-lg dark:text-accent">Full-bleed accent section</h2>
        <p className="body-lg mt-16">In dark mode this becomes surface-200 with an accent headline.</p>
      </section>

      <footer className="mt-64 border-t border-border pt-24">
        <p className="caption text-ink-muted">Assistive prototype, not a medical device.</p>
      </footer>
    </main>
  );
}
