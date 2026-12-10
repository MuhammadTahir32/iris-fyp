import { AnimatePresence, m } from "motion/react";
import { CircleCheck } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { focusOnMount } from "../lib/focus";
import { ErrorText, Field, Honeypot, inputClass } from "../components/form";
import { Section } from "../components/Section";
import { StatusBadge } from "../components/StatusBadge";
import { APP_BAND } from "../content/app";
import { SECTION_IDS } from "../content/site";
import { failureMessage, submitForm } from "../lib/submit";
import { TURNSTILE_FAILED, TURNSTILE_ON, TURNSTILE_PENDING, useTurnstile } from "../lib/turnstile";
import { buttonPrimary } from "../lib/ui";
import { validateEmail } from "../lib/validation";

const fade = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.25, ease: [0, 0, 0.2, 1] as const } },
  exit: { opacity: 0, transition: { duration: 0.15, ease: [0.4, 0, 1, 1] as const } },
};

function Waitlist() {
  const w = APP_BAND.waitlist;
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [fieldError, setFieldError] = useState<string>();
  const [formError, setFormError] = useState<string>();
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const input = useRef<HTMLInputElement>(null);
  const turnstile = useTurnstile();

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(undefined);
    const err = validateEmail(email);
    setFieldError(err);
    if (err) {
      input.current?.focus();
      return;
    }
    setState("sending");
    const turnstileToken = await turnstile.getToken();
    if (TURNSTILE_ON && !turnstileToken) {
      setState("idle");
      setFormError(turnstile.hasFailed() ? TURNSTILE_FAILED : TURNSTILE_PENDING);
      if (turnstile.hasFailed()) turnstile.reset(); // retry on the next attempt
      return;
    }
    const result = await submitForm({ type: "waitlist", email: email.trim() }, { website, turnstileToken });
    turnstile.reset();
    if (result.ok) {
      setState("done");
    } else {
      setState("idle");
      setFormError(failureMessage(result));
    }
  }

  return (
    <div className="rounded-12 bg-surface-100 p-24 text-ink md:p-32">
      <h3 className="heading-sm">{w.heading}</h3>
      <AnimatePresence mode="wait" initial={false}>
        {state === "done" ? (
          <m.p
            key="done"
            {...fade}
            ref={focusOnMount}
            tabIndex={-1}
            role="status"
            className="body-md mt-16 flex items-start gap-12 outline-none"
          >
            <CircleCheck size={24} strokeWidth={1.75} className="shrink-0 text-accent" aria-hidden="true" />
            <span>{w.success}</span>
          </m.p>
        ) : (
          <m.form key="form" {...fade} noValidate onSubmit={onSubmit} className="relative mt-16 flex flex-col gap-16">
            <p className="body-md">{w.text}</p>
            <Field id="waitlist-email" label={w.label} error={fieldError}>
              {(p) => (
                <input
                  {...p}
                  ref={input}
                  type="email"
                  name="email"
                  autoComplete="email"
                  inputMode="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onBlur={() => email && setFieldError(validateEmail(email))}
                  className={inputClass(Boolean(fieldError))}
                />
              )}
            </Field>
            <Honeypot value={website} onChange={setWebsite} />
            <button type="submit" disabled={state === "sending"} className={`${buttonPrimary} disabled:cursor-wait`}>
              {state === "sending" ? w.sending : w.button}
            </button>
            <div aria-live="polite">{formError && <ErrorText>{formError}</ErrorText>}</div>
            <p className="caption text-ink-muted">{w.privacy}</p>
          </m.form>
        )}
      </AnimatePresence>
      {/* Outside the animated form so the Turnstile widget survives "send another". */}
      <div ref={turnstile.container} className="mt-16 empty:hidden" />
    </div>
  );
}

export function AppBand() {
  return (
    <Section
      id={SECTION_IDS.app}
      title={APP_BAND.title}
      className="bg-accent text-on-accent dark:bg-surface-200 dark:text-ink"
      headingClassName="dark:text-accent"
    >
      <div className="mt-24 grid gap-40 lg:grid-cols-2 lg:gap-64">
        <div className="flex flex-col items-start gap-24">
          <p className="body-lg max-w-xl">{APP_BAND.lead}</p>
          <StatusBadge status="planned" onAccent />
          <div className="flex flex-col items-start gap-8">
            <button
              type="button"
              disabled
              aria-describedby="apk-note"
              className="button cursor-not-allowed rounded-6 border border-on-accent px-24 py-12 text-on-accent dark:border-border dark:text-ink-muted"
            >
              {APP_BAND.download}
            </button>
            <p id="apk-note" className="body-sm">
              {APP_BAND.downloadNote}
            </p>
          </div>
        </div>
        <Waitlist />
      </div>
    </Section>
  );
}
