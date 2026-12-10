import { CircleAlert } from "lucide-react";
import type { ReactNode } from "react";

// Form building blocks: label, control, hint and error wired together for screen readers (design file §11).

export function inputClass(invalid: boolean) {
  return `body-md block w-full rounded-6 border bg-surface-100 px-16 py-12 text-ink transition-colors duration-150 ease-out placeholder:text-ink-muted ${
    invalid ? "border-alert" : "border-border"
  }`;
}

type ControlProps = { id: string; "aria-invalid": boolean; "aria-describedby"?: string };

type FieldProps = {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  optional?: boolean;
  /** Label colour override for fields on an accent fill. */
  labelClassName?: string;
  children: (props: ControlProps) => ReactNode;
};

export function Field({ id, label, error, hint, optional, labelClassName = "text-ink", children }: FieldProps) {
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  return (
    <div className="flex flex-col gap-8">
      <label htmlFor={id} className={`label ${labelClassName}`}>
        {label}
        {optional && <span className="font-normal"> (optional)</span>}
      </label>
      {children({ id, "aria-invalid": Boolean(error), "aria-describedby": describedBy })}
      {hint && (
        <p id={`${id}-hint`} className="caption text-ink-muted">
          {hint}
        </p>
      )}
      {error && <ErrorText id={`${id}-error`}>{error}</ErrorText>}
    </div>
  );
}

/** Error text: alert colour plus an icon and words, never colour alone. */
export function ErrorText({ id, children, className = "" }: { id?: string; children: ReactNode; className?: string }) {
  return (
    <p id={id} className={`body-sm flex items-start gap-8 text-alert ${className}`}>
      <CircleAlert size={20} strokeWidth={1.75} className="shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}

/** Spam trap. Hidden from people and screen readers; bots that fill every field get dropped by the server. */
export function Honeypot({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] h-[1px] w-[1px] overflow-hidden">
      <label>
        Website
        <input
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      </label>
    </div>
  );
}
