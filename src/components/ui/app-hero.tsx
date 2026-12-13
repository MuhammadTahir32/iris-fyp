import { CircleCheck } from "lucide-react";
import { useId, useState, useSyncExternalStore, type FormEvent } from "react";
import { APP } from "../../content/app";
import { failureMessage, submitForm } from "../../lib/submit";
import { TURNSTILE_FAILED, TURNSTILE_ON, TURNSTILE_PENDING, useTurnstile } from "../../lib/turnstile";
import { buttonPrimary, buttonSecondary } from "../../lib/ui";
import { validateEmail } from "../../lib/validation";
import { StatusBadge } from "../StatusBadge";
import { ErrorText, Honeypot, inputClass } from "../form";

// The app section's content (docs/REDESIGN_PLAN.md §5, "Android app"): the title with its status and one line on
// the left, the waitlist card on the right (stacked on phones and tablets), the two centred on each other. First adapted
// from the brief's integration hero; its emoji rows were removed on 2026-12-14 at Muizz's request.

const noSubscribe = () => () => {};
const isClient = () => true;
const isServer = () => false;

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
      <div role="status" className="flex flex-col items-start gap-8">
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
    <form noValidate onSubmit={onSubmit} className="@container relative flex w-full flex-col gap-8">
      <label htmlFor={`${uid}-email`} className="label text-ink">
        {F.label}
      </label>
      {/* Side by side only when the card is wide enough (a container query, not the screen width). */}
      <div className="flex flex-col gap-8 @md:flex-row">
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
  return (
    <div className="page-x grid w-full items-center gap-40 lg:grid-cols-2 lg:gap-64 xl:gap-96">
      <div className="flex flex-col items-start gap-24">
        <div className="flex flex-wrap items-center gap-x-16 gap-y-8">
          <h2 id="android-app-heading" className="heading-xl text-balance">
            {APP.title}
          </h2>
          <StatusBadge status="planned" />
        </div>
        <p className="body-lg max-w-2xl">{APP.lead}</p>
      </div>
      <div className="rounded-12 border border-border bg-surface-200 p-24 md:p-40">
        <WaitlistForm />
        <p className="body-sm mt-24 border-t border-border pt-24 text-ink-muted">{APP.apkNote}</p>
      </div>
    </div>
  );
}
