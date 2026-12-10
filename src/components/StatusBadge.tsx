export type Status = "works" | "in-progress" | "partly" | "planned" | "problem";

export const STATUS_LABELS: Record<Status, string> = {
  works: "Works today",
  "in-progress": "In progress",
  partly: "Partly working",
  planned: "Planned",
  problem: "Problem",
};

/** Feature/progress status, styled from the design file's status table (§6.5). Always carries a text label. */
export function StatusBadge({
  status,
  label,
  onAccent = false,
}: {
  status: Status;
  label?: string;
  /** sits on a light-mode accent fill */ onAccent?: boolean;
}) {
  const text = label ?? STATUS_LABELS[status];
  const base = "label inline-flex items-center gap-8 rounded-4 px-8 py-2 whitespace-nowrap";

  switch (status) {
    case "works":
      return <span className={`${base} border border-accent bg-accent text-on-accent`}>{text}</span>;
    case "in-progress":
      return <span className={`${base} border border-accent text-accent`}>{text}</span>;
    case "partly":
      return (
        <span className={`${base} border border-border text-ink`}>
          {/* half-filled marker: border outline with an accent half-fill */}
          <span aria-hidden="true" className="relative block size-8 overflow-hidden rounded-full border border-accent">
            <span className="absolute inset-y-0 left-0 w-1/2 bg-accent" />
          </span>
          {text}
        </span>
      );
    case "planned":
      return onAccent ? (
        <span className={`${base} border border-on-accent text-on-accent dark:border-border dark:text-ink-muted`}>
          {text}
        </span>
      ) : (
        <span className={`${base} border border-border text-ink-muted`}>{text}</span>
      );
    case "problem":
      return <span className={`${base} border border-alert bg-alert text-on-alert`}>{text}</span>;
  }
}
