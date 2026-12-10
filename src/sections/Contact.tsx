import { AnimatePresence, m } from "motion/react";
import { CircleCheck } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { focusOnMount } from "../lib/focus";
import { ErrorText, Field, Honeypot, inputClass } from "../components/form";
import { Section } from "../components/Section";
import { CONTACT } from "../content/contact";
import { SECTION_IDS } from "../content/site";
import { failureMessage, submitForm } from "../lib/submit";
import { TURNSTILE_FAILED, TURNSTILE_ON, TURNSTILE_PENDING, useTurnstile } from "../lib/turnstile";
import { buttonPrimary, buttonSecondary } from "../lib/ui";
import { INQUIRY_KINDS, LIMITS, validateInquiry, type FieldErrors, type InquiryInput } from "../lib/validation";

const EMPTY: InquiryInput = { kind: "", name: "", organisation: "", email: "", message: "" };
const ORDER: (keyof InquiryInput)[] = ["kind", "name", "organisation", "email", "message"];

const fade = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.25, ease: [0, 0, 0.2, 1] as const } },
  exit: { opacity: 0, transition: { duration: 0.15, ease: [0.4, 0, 1, 1] as const } },
};

function ContactForm() {
  const f = CONTACT.form;
  const [values, setValues] = useState<InquiryInput>(EMPTY);
  const [website, setWebsite] = useState("");
  const [errors, setErrors] = useState<FieldErrors<InquiryInput>>({});
  const [formError, setFormError] = useState<string>();
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [sentName, setSentName] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const turnstile = useTurnstile();

  const set = (key: keyof InquiryInput) => (value: string) => {
    setValues((v) => ({ ...v, [key]: value }));
    // Clear a field's error as soon as it's fixed.
    if (errors[key]) setErrors((e) => ({ ...e, [key]: validateInquiry({ ...values, [key]: value })[key] }));
  };
  const check = (key: keyof InquiryInput) => () => {
    if (values[key]) setErrors((e) => ({ ...e, [key]: validateInquiry(values)[key] }));
  };

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(undefined);
    const found = validateInquiry(values);
    setErrors(found);
    const first = ORDER.find((k) => found[k]);
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`#contact-${first}`)?.focus();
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
    const result = await submitForm(
      {
        type: "inquiry",
        kind: values.kind,
        name: values.name.trim(),
        organisation: values.organisation.trim(),
        email: values.email.trim(),
        message: values.message.trim(),
      },
      { website, turnstileToken },
    );
    turnstile.reset();
    if (result.ok) {
      setSentName(values.name.trim().split(/\s+/)[0]);
      setValues(EMPTY);
      setState("done");
    } else {
      setState("idle");
      setFormError(failureMessage(result));
    }
  }

  return (
    <div className="rounded-12 bg-surface-200 p-24 md:p-32">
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
            <CircleCheck size={24} strokeWidth={1.75} className="text-accent" aria-hidden="true" />
            <h3 className="heading-sm">{f.successTitle}</h3>
            <p className="body-md">{f.success(sentName)}</p>
            <button type="button" onClick={() => setState("idle")} className={buttonSecondary}>
              {f.another}
            </button>
          </m.div>
        ) : (
          <m.form
            key="form"
            {...fade}
            ref={formRef}
            noValidate
            onSubmit={onSubmit}
            className="relative flex flex-col gap-24"
          >
            <Field id="contact-kind" label={f.kind} error={errors.kind}>
              {(p) => (
                <select
                  {...p}
                  name="kind"
                  value={values.kind}
                  onChange={(e) => set("kind")(e.target.value)}
                  className={`${inputClass(Boolean(errors.kind))} cursor-pointer`}
                >
                  <option value="" disabled>
                    {f.kindPlaceholder}
                  </option>
                  {INQUIRY_KINDS.map((k) => (
                    <option key={k.value} value={k.value}>
                      {k.label}
                    </option>
                  ))}
                </select>
              )}
            </Field>

            <div className="grid gap-24 md:grid-cols-2">
              <Field id="contact-name" label={f.name} error={errors.name}>
                {(p) => (
                  <input
                    {...p}
                    name="name"
                    autoComplete="name"
                    maxLength={LIMITS.name}
                    value={values.name}
                    onChange={(e) => set("name")(e.target.value)}
                    onBlur={check("name")}
                    className={inputClass(Boolean(errors.name))}
                  />
                )}
              </Field>
              <Field id="contact-organisation" label={f.organisation} optional error={errors.organisation}>
                {(p) => (
                  <input
                    {...p}
                    name="organisation"
                    autoComplete="organization"
                    maxLength={LIMITS.organisation}
                    value={values.organisation}
                    onChange={(e) => set("organisation")(e.target.value)}
                    className={inputClass(Boolean(errors.organisation))}
                  />
                )}
              </Field>
            </div>

            <Field id="contact-email" label={f.email} error={errors.email}>
              {(p) => (
                <input
                  {...p}
                  type="email"
                  name="email"
                  autoComplete="email"
                  inputMode="email"
                  value={values.email}
                  onChange={(e) => set("email")(e.target.value)}
                  onBlur={check("email")}
                  className={inputClass(Boolean(errors.email))}
                />
              )}
            </Field>

            <Field id="contact-message" label={f.message} hint={f.messageHint} error={errors.message}>
              {(p) => (
                <textarea
                  {...p}
                  name="message"
                  rows={5}
                  maxLength={LIMITS.message}
                  value={values.message}
                  onChange={(e) => set("message")(e.target.value)}
                  onBlur={check("message")}
                  className={`${inputClass(Boolean(errors.message))} min-h-128 resize-y`}
                />
              )}
            </Field>

            <Honeypot value={website} onChange={setWebsite} />

            <div aria-live="polite">{formError && <ErrorText>{formError}</ErrorText>}</div>

            <div className="flex flex-col gap-16 md:flex-row md:items-center md:justify-between">
              <p className="caption max-w-sm text-ink-muted">{f.privacy}</p>
              <button type="submit" disabled={state === "sending"} className={`${buttonPrimary} disabled:cursor-wait`}>
                {state === "sending" ? f.sending : f.submit}
              </button>
            </div>
          </m.form>
        )}
      </AnimatePresence>
      {/* Outside the animated form so the Turnstile widget survives "send another". */}
      <div ref={turnstile.container} className="mt-16 empty:hidden" />
    </div>
  );
}

export function Contact() {
  return (
    <Section id={SECTION_IDS.contact} title={CONTACT.title}>
      <div className="mt-24 grid gap-48 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-64">
        <div>
          <p className="body-lg">{CONTACT.lead}</p>
          <h3 className="heading-xs mt-40">{CONTACT.audiencesHeading}</h3>
          <ul className="mt-16 flex flex-col gap-12">
            {CONTACT.audiences.map((a) => (
              <li key={a} className="body-md border-t border-border pt-12">
                {a}
              </li>
            ))}
          </ul>
        </div>
        <ContactForm />
      </div>
    </Section>
  );
}
