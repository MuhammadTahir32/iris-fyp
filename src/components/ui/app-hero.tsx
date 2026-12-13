import { CircleCheck } from "lucide-react";
import { useEffect, useId, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { APP } from "../../content/app";
import { failureMessage, submitForm } from "../../lib/submit";
import { TURNSTILE_FAILED, TURNSTILE_ON, TURNSTILE_PENDING, useTurnstile } from "../../lib/turnstile";
import { buttonPrimary, buttonSecondary } from "../../lib/ui";
import { validateEmail } from "../../lib/validation";
import { StatusBadge } from "../StatusBadge";
import { ErrorText, Honeypot, inputClass } from "../form";
import "../../styles/app-rows.css";

// The app section's content (docs/REDESIGN_PLAN.md §5, "Android app"), adapted from the brief's integration hero
// (21st.dev): a centred title, one line and one action over two rows of round icons drifting in opposite
// directions. Adapted to the design system: the title is an h2 with its status beside it (no pill above it), the
// action is the waitlist email box, the icons are Fluent Emoji 3D files served from this site (MIT; the
// brief's third-party logos and CDN are out), no dotted background and no edge fades (gradients and textures
// are banned). Motion rules: src/styles/app-rows.css.

const noSubscribe = () => () => {};
const isClient = () => true;
const isServer = () => false;

const SETS_PER_ROW = 8; // two identical halves of four sets: wide enough for a 2560px window

function EmojiRow({ names, dir }: { names: readonly string[]; dir: "left" | "right" }) {
  const items = Array.from({ length: SETS_PER_ROW }).flatMap(() => names);
  return (
    <div className="ar-row" data-dir={dir}>
      {items.map((name, i) => (
        <span key={i} className="ar-item">
          <span className="flex size-48 items-center justify-center rounded-full border border-border bg-surface-100 shadow-sm md:size-64 dark:bg-surface-200">
            <img
              src={`/emoji/${name}.webp`}
              alt=""
              width={40}
              height={40}
              loading="lazy"
              decoding="async"
              className="size-32 md:size-40"
            />
          </span>
        </span>
      ))}
    </div>
  );
}

function WaitlistForm() {
  const F = APP.form;
  const uid = useId();
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [error, setError] = useState<string>();
  const [state, setState] = useState<"ready" | "sending" | "done">("ready");
  // Off in the prerendered HTML (server snapshot false): without JavaScript the button would put the email in the URL.
  const hydrated = useSyncExternalStore(noSubscribe, isClient, isServer);
  const turnstile = useTurnstile();

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const invalid = validateEmail(email);
    if (invalid) {
      setError(invalid);
      return;
    }
    setError(undefined);
    setState("sending");
    const turnstileToken = await turnstile.getToken();
    if (TURNSTILE_ON && !turnstileToken) {
      setState("ready");
      setError(turnstile.hasFailed() ? TURNSTILE_FAILED : TURNSTILE_PENDING);
      if (turnstile.hasFailed()) turnstile.reset();
      return;
    }
    const result = await submitForm({ type: "waitlist", email: email.trim() }, { website, turnstileToken });
    turnstile.reset();
    if (result.ok) {
      setEmail("");
      setState("done");
    } else {
      setState("ready");
      setError(failureMessage(result));
    }
  }

  if (state === "done") {
    return (
      <div role="status" className="mx-auto flex max-w-md flex-col items-center gap-8">
        <CircleCheck size={24} strokeWidth={1.75} className="text-accent" aria-hidden="true" />
        <p className="heading-sm">{F.doneTitle}</p>
        <p className="body-md">{F.done}</p>
        <button type="button" onClick={() => setState("ready")} className={`${buttonSecondary} mt-8`}>
          {F.again}
        </button>
      </div>
    );
  }

  const describedBy = [`${uid}-privacy`, error && `${uid}-error`].filter(Boolean).join(" ");
  return (
    <form noValidate onSubmit={onSubmit} className="relative mx-auto flex w-full max-w-lg flex-col gap-8 text-left">
      <label htmlFor={`${uid}-email`} className="label text-ink">
        {F.label}
      </label>
      <div className="flex flex-col gap-8 md:flex-row">
        <input
          id={`${uid}-email`}
          type="email"
          name="email"
          autoComplete="email"
          inputMode="email"
          placeholder={F.placeholder}
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (error) setError(undefined);
          }}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className={`${inputClass(Boolean(error))} min-w-0 flex-1`}
        />
        <button type="submit" disabled={!hydrated || state === "sending"} className={buttonPrimary}>
          {state === "sending" ? F.sending : F.join}
        </button>
      </div>
      {error && <ErrorText id={`${uid}-error`}>{error}</ErrorText>}
      <p id={`${uid}-privacy`} className="caption text-ink-muted">
        {F.privacy}
      </p>
      <noscript>
        <p className="body-sm">{F.noScript}</p>
      </noscript>
      <Honeypot value={website} onChange={setWebsite} />
      <div ref={turnstile.container} className="empty:hidden" />
    </form>
  );
}

export default function AppHero() {
  const rows = useRef<HTMLDivElement>(null);
  const [onScreen, setOnScreen] = useState(true); // the prerender and no-JS visits keep them moving
  useEffect(() => {
    const el = rows.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOnScreen(!!e?.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <>
      <div className="page-x w-full text-center">
        <div className="flex flex-wrap items-center justify-center gap-x-16 gap-y-8">
          <h2 id="android-app-heading" className="heading-lg text-balance">
            {APP.title}
          </h2>
          <StatusBadge status="planned" />
        </div>
        <p className="body-lg mx-auto mt-16 max-w-2xl text-balance">{APP.lead}</p>
        <div className="mt-32">
          <WaitlistForm />
        </div>
        <p className="body-sm mt-16 text-balance text-ink-muted">{APP.apkNote}</p>
      </div>

      <div
        ref={rows}
        aria-hidden="true"
        data-paused={onScreen ? undefined : ""}
        className="ar-rows mt-48 flex flex-col gap-16 overflow-hidden py-8 md:mt-64 md:gap-24"
      >
        <EmojiRow names={APP.rows[0]} dir="left" />
        <EmojiRow names={APP.rows[1]} dir="right" />
      </div>
    </>
  );
}
