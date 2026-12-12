import { AnimatePresence, m } from "motion/react";
import { CircleCheck } from "lucide-react";
import { useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import { CONTACT } from "../../content/contact";
import { focusOnMount } from "../../lib/focus";
import { failureMessage, submitForm } from "../../lib/submit";
import { TURNSTILE_FAILED, TURNSTILE_ON, TURNSTILE_PENDING, useTurnstile } from "../../lib/turnstile";
import { buttonPrimary, buttonSecondary } from "../../lib/ui";
import { LIMITS, validateEmail, validateInquiry, type InquiryInput, type InquiryKind } from "../../lib/validation";
import { ErrorText, Honeypot, inputClass } from "../form";

// The contact question flow (docs/REDESIGN_PLAN.md §5, "Android app + Get in touch"), adapted from the brief's
// question tool: one question at a time, lettered options, Previous/Next, and a summary before sending.
// It branches on the first answer. The waitlist path asks for an email only; every other path asks for a
// name, organisation (optional), email and message, then shows a summary. Same Supabase function, Turnstile
// and honeypot as before. Native radios and labelled inputs, so it works with a keyboard and screen readers;
// letter keys pick an option; focus moves to each new question.

const F = CONTACT.flow;
type Kind = InquiryKind | "waitlist";
type Answers = { kind: Kind | ""; name: string; organisation: string; email: string; message: string };
type StepId = "kind" | "name" | "organisation" | "email" | "message" | "review";

const EMPTY: Answers = { kind: "", name: "", organisation: "", email: "", message: "" };
const pathFor = (kind: Answers["kind"]): StepId[] =>
  kind === "waitlist" ? ["kind", "email"] : ["kind", "name", "organisation", "email", "message", "review"];

const fade = {
  initial: { opacity: 0, x: 12 },
  animate: { opacity: 1, x: 0, transition: { duration: 0.25, ease: [0, 0, 0.2, 1] as const } },
  exit: { opacity: 0, x: -8, transition: { duration: 0.15, ease: [0.4, 0, 1, 1] as const } },
};

const letter = (i: number) => String.fromCharCode(65 + i);

function errorFor(step: StepId, a: Answers): string | undefined {
  if (step === "kind") return a.kind ? undefined : F.kind.error;
  if (step === "email") return validateEmail(a.email);
  if (step === "review") return undefined;
  const all = validateInquiry({ ...(a as InquiryInput), kind: "other" });
  return all[step];
}

/** Question heading + control + hint + error, wired together for screen readers. */
function TextQuestion({
  id,
  title,
  hint,
  error,
  children,
}: {
  id: string;
  title: string;
  hint?: string;
  error?: string;
  children: (p: { id: string; "aria-invalid": boolean; "aria-describedby"?: string }) => ReactNode;
}) {
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  return (
    <div className="flex flex-col gap-12">
      <label htmlFor={id} className="heading-sm text-ink">
        {title}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="body-sm text-ink-muted">
          {hint}
        </p>
      )}
      {children({ id, "aria-invalid": Boolean(error), "aria-describedby": describedBy })}
      {error && <ErrorText id={`${id}-error`}>{error}</ErrorText>}
    </div>
  );
}

export default function QuestionFlow() {
  const [answers, setAnswers] = useState<Answers>(EMPTY);
  const [index, setIndex] = useState(0);
  const [error, setError] = useState<string>();
  const [formError, setFormError] = useState<string>();
  const [state, setState] = useState<"asking" | "sending" | "done">("asking");
  const [sent, setSent] = useState<{ waitlist: boolean; name: string }>({ waitlist: false, name: "" });
  const [website, setWebsite] = useState("");
  const turnstile = useTurnstile();
  const focusTarget = useRef<HTMLElement | null>(null);

  const path = pathFor(answers.kind);
  const step = path[index] ?? "kind";
  const isWaitlist = answers.kind === "waitlist";
  const isLast = index === path.length - 1;
  const total = path.length;

  // Each new question takes focus when it mounts (after the previous one's exit animation), never on page load.
  const pendingFocus = useRef(false);
  /** Set by "Change" on the summary: the next Next goes straight back to the summary. */
  const backToReview = useRef(false);

  const set = (key: keyof Answers, value: string) => {
    setAnswers((a) => ({ ...a, [key]: value }));
    if (error) setError(undefined);
  };

  const go = (to: number) => {
    pendingFocus.current = true;
    setError(undefined);
    setFormError(undefined);
    setIndex(Math.max(0, Math.min(to, path.length - 1)));
  };

  async function send() {
    setFormError(undefined);
    setState("sending");
    const turnstileToken = await turnstile.getToken();
    if (TURNSTILE_ON && !turnstileToken) {
      setState("asking");
      setFormError(turnstile.hasFailed() ? TURNSTILE_FAILED : TURNSTILE_PENDING);
      if (turnstile.hasFailed()) turnstile.reset(); // retry on the next attempt
      return;
    }
    const result =
      answers.kind === "waitlist"
        ? await submitForm({ type: "waitlist", email: answers.email.trim() }, { website, turnstileToken })
        : await submitForm(
            {
              type: "inquiry",
              kind: answers.kind,
              name: answers.name.trim(),
              organisation: answers.organisation.trim(),
              email: answers.email.trim(),
              message: answers.message.trim(),
            },
            { website, turnstileToken },
          );
    turnstile.reset();
    if (result.ok) {
      setSent({ waitlist: answers.kind === "waitlist", name: answers.name.trim().split(/\s+/)[0] ?? "" });
      setAnswers(EMPTY);
      setIndex(0);
      setState("done");
    } else {
      setState("asking");
      setFormError(failureMessage(result));
    }
  }

  /** Next question, or straight back to the summary after a "Change". */
  function advance() {
    if (backToReview.current && path.includes("review")) {
      backToReview.current = false;
      go(path.indexOf("review"));
    } else go(index + 1);
  }

  function onNext(e: FormEvent) {
    e.preventDefault();
    const err = errorFor(step, answers);
    if (err) {
      setError(err);
      focusTarget.current?.focus();
      return;
    }
    if (isLast) void send();
    else advance();
  }

  // Letter keys pick an option on the first question (A = first option, and so on).
  const onKindKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.key.length !== 1) return;
    const i = e.key.toUpperCase().charCodeAt(0) - 65;
    const option = F.kind.options[i];
    if (!option) return;
    e.preventDefault();
    set("kind", option.id);
    e.currentTarget.querySelector<HTMLInputElement>(`input[value="${option.id}"]`)?.focus();
  };

  const kindLabel = F.kind.options.find((o) => o.id === answers.kind)?.label ?? "";
  const stepLabel = step === "review" ? F.reviewStep : F.step(index + 1, total);
  const primary = isLast ? (isWaitlist ? F.join : F.send) : F.next;
  const ref = (el: HTMLElement | null) => {
    focusTarget.current = el;
    if (el && pendingFocus.current) {
      pendingFocus.current = false;
      el.focus();
    }
  };

  return (
    <div className="relative flex min-h-[520px] flex-col rounded-12 border border-border bg-surface-200 p-24 md:p-32">
      <AnimatePresence mode="wait" initial={false}>
        {state === "done" ? (
          <m.div
            key="done"
            {...fade}
            ref={focusOnMount}
            tabIndex={-1}
            role="status"
            className="flex flex-col items-start gap-16 outline-none"
          >
            <CircleCheck size={32} strokeWidth={1.75} className="text-accent" aria-hidden="true" />
            <h3 className="heading-md">{sent.waitlist ? F.done.waitlistTitle : F.done.inquiryTitle}</h3>
            <p className="body-md">{sent.waitlist ? F.done.waitlist : F.done.inquiry(sent.name)}</p>
            <button
              type="button"
              onClick={() => {
                pendingFocus.current = true;
                setState("asking");
              }}
              className={buttonSecondary}
            >
              {F.done.again}
            </button>
          </m.div>
        ) : (
          <m.form
            key={step}
            {...fade}
            noValidate
            onSubmit={onNext}
            aria-label={F.label}
            className="flex flex-1 flex-col"
          >
            {/* Progress: where you are, in words and as a bar. */}
            <div className="flex items-center justify-between gap-16">
              <p className="label text-ink-muted" aria-live="polite">
                {stepLabel}
              </p>
              <div aria-hidden="true" className="flex gap-4">
                {path.map((s, i) => (
                  <span
                    key={s}
                    className={`block h-4 rounded-full transition-[width,background-color] duration-250 ease-out ${
                      i === index ? "w-24 bg-accent" : i < index ? "w-12 bg-accent" : "w-12 bg-border"
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="mt-24 flex-1">
              {step === "kind" && (
                <fieldset aria-describedby={error ? "q-kind-error" : "q-kind-keys"} className="m-0 border-0 p-0">
                  <legend id="q-kind-title" className="heading-sm mb-16 p-0 text-ink">
                    {F.kind.title}
                  </legend>
                  <div
                    role="radiogroup"
                    tabIndex={-1}
                    aria-labelledby="q-kind-title"
                    onKeyDown={onKindKey}
                    className="flex flex-col gap-4"
                  >
                    {F.kind.options.map((o, i) => {
                      const on = answers.kind === o.id;
                      return (
                        <label
                          key={o.id}
                          className={`group flex cursor-pointer items-start gap-12 rounded-8 border px-12 py-8 transition-colors duration-150 ease-out ${
                            on ? "border-accent bg-surface-100" : "border-transparent hover:bg-surface-100"
                          }`}
                        >
                          <input
                            ref={on || (!answers.kind && i === 0) ? ref : undefined}
                            type="radio"
                            name="kind"
                            value={o.id}
                            checked={on}
                            onChange={() => set("kind", o.id)}
                            className="peer sr-only"
                          />
                          <span
                            aria-hidden="true"
                            className={`label mt-2 flex size-24 shrink-0 items-center justify-center rounded-4 border transition-colors duration-150 ease-out peer-focus-visible:ring-2 peer-focus-visible:ring-focus-ring peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-surface-200 ${
                              on ? "border-accent bg-accent text-on-accent" : "border-border text-ink-muted"
                            }`}
                          >
                            {letter(i)}
                          </span>
                          <span className="body-md">
                            {o.label}
                            {"description" in o && o.description && (
                              <span className="body-sm block text-ink-muted">{o.description}</span>
                            )}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                  {error ? (
                    <ErrorText id="q-kind-error" className="mt-16">
                      {error}
                    </ErrorText>
                  ) : (
                    <p id="q-kind-keys" className="caption mt-16 text-ink-muted">
                      {F.kind.keys}
                    </p>
                  )}
                </fieldset>
              )}

              {step === "name" && (
                <TextQuestion id="q-name" title={F.name.title} error={error}>
                  {(p) => (
                    <input
                      {...p}
                      ref={ref}
                      name="name"
                      autoComplete="name"
                      maxLength={LIMITS.name}
                      value={answers.name}
                      onChange={(e) => set("name", e.target.value)}
                      className={inputClass(Boolean(error))}
                    />
                  )}
                </TextQuestion>
              )}

              {step === "organisation" && (
                <TextQuestion id="q-organisation" title={F.organisation.title} hint={F.organisation.hint} error={error}>
                  {(p) => (
                    <input
                      {...p}
                      ref={ref}
                      name="organisation"
                      autoComplete="organization"
                      maxLength={LIMITS.organisation}
                      value={answers.organisation}
                      onChange={(e) => set("organisation", e.target.value)}
                      className={inputClass(Boolean(error))}
                    />
                  )}
                </TextQuestion>
              )}

              {step === "email" && (
                <TextQuestion
                  id="q-email"
                  title={isWaitlist ? F.email.waitlistTitle : F.email.title}
                  hint={isWaitlist ? F.email.waitlistHint : F.email.hint}
                  error={error}
                >
                  {(p) => (
                    <input
                      {...p}
                      ref={ref}
                      type="email"
                      name="email"
                      autoComplete="email"
                      inputMode="email"
                      maxLength={LIMITS.email}
                      value={answers.email}
                      onChange={(e) => set("email", e.target.value)}
                      className={inputClass(Boolean(error))}
                    />
                  )}
                </TextQuestion>
              )}

              {step === "message" && (
                <TextQuestion id="q-message" title={F.message.title} hint={F.message.hint} error={error}>
                  {(p) => (
                    <textarea
                      {...p}
                      ref={ref}
                      name="message"
                      rows={6}
                      maxLength={LIMITS.message}
                      value={answers.message}
                      onChange={(e) => set("message", e.target.value)}
                      className={`${inputClass(Boolean(error))} min-h-160 resize-y`}
                    />
                  )}
                </TextQuestion>
              )}

              {step === "review" && (
                <div>
                  <h3 ref={ref} tabIndex={-1} className="heading-sm outline-none">
                    {F.review.title}
                  </h3>
                  <dl className="mt-16 flex flex-col">
                    {(
                      [
                        ["kind", kindLabel, 0],
                        ["name", answers.name.trim(), 1],
                        ["organisation", answers.organisation.trim() || F.review.none, 2],
                        ["email", answers.email.trim(), 3],
                        ["message", answers.message.trim(), 4],
                      ] as const
                    ).map(([key, value, at]) => (
                      <div key={key} className="flex items-start gap-16 border-t border-border py-12">
                        <dt className="label w-96 shrink-0 pt-2 text-ink-muted">{F.review.labels[key]}</dt>
                        <dd className="m-0 flex min-w-0 flex-1 items-start justify-between gap-16">
                          <span className="body-sm min-w-0 break-words whitespace-pre-line">{value}</span>
                          <button
                            type="button"
                            onClick={() => {
                              backToReview.current = true;
                              go(at);
                            }}
                            className="label min-h-24 shrink-0 cursor-pointer text-accent underline underline-offset-4 hover:text-ink"
                          >
                            {F.review.change}
                            <span className="sr-only"> {F.review.labels[key].toLowerCase()}</span>
                          </button>
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}
            </div>

            <Honeypot value={website} onChange={setWebsite} />

            <div aria-live="polite">{formError && <ErrorText className="mt-16">{formError}</ErrorText>}</div>

            {isLast && <p className="caption mt-16 text-ink-muted">{F.privacy}</p>}

            <div className="mt-24 flex flex-wrap items-center justify-between gap-12">
              {index > 0 ? (
                <button type="button" onClick={() => go(index - 1)} className={buttonSecondary}>
                  {F.previous}
                </button>
              ) : (
                <span />
              )}
              <div className="flex flex-wrap items-center gap-12">
                {step === "organisation" && (
                  <button
                    type="button"
                    onClick={() => {
                      set("organisation", "");
                      advance();
                    }}
                    className={buttonSecondary}
                  >
                    {F.skip}
                  </button>
                )}
                <button
                  type="submit"
                  disabled={state === "sending"}
                  className={`${buttonPrimary} disabled:cursor-wait`}
                >
                  {state === "sending" ? F.sending : primary}
                </button>
              </div>
            </div>
          </m.form>
        )}
      </AnimatePresence>
      {/* Outside the animated steps so the Turnstile widget survives every step change. */}
      <div ref={turnstile.container} className="mt-16 empty:hidden" />
    </div>
  );
}
