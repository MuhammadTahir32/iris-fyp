import { Ear } from "lucide-react";
import { CONTACT } from "../../content/contact";
import type { FlowView } from "./question-flow";

// The left panel's viewfinder (docs/REDESIGN_PLAN.md §5, "Get in touch"): what the glasses would see and say
// as someone introduces themselves through the form. A dark scene in both themes (the glasses' view), framed by
// four corner marks that close in as answers arrive; in the middle a round "face" that fills with the person's
// initials; under it the line I.R.I.S. would whisper ("This is Sara Ahmed, an investor at Alpha Capital."), then
// where replies go and the start of the message. On send the marks lock on in teal and it reads "Recognised".
//
// It only mirrors the form (no data of its own, nothing sent from here), so it is hidden from screen readers:
// the form already says everything. Motion is CSS transitions only, which the site's reduced-motion rule cuts.

const V = CONTACT.viewfinder;

/** Up to two initials, from the first and last word of the name (any script). */
function initials(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const first = Array.from(words[0] ?? "")[0] ?? "";
  const last = words.length > 1 ? (Array.from(words[words.length - 1] ?? "")[0] ?? "") : "";
  return (first + last).toLocaleUpperCase();
}

const clip = (text: string, max: number) => (text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text);

export function ContactViewfinder({ view }: { view: FlowView | null }) {
  const a = view?.answers;
  const done = view?.state === "done";
  const name = clip(a?.name.trim() ?? "", 40);
  const org = clip(a?.organisation.trim() ?? "", 40);
  const email = a?.email.trim() ?? "";
  const message = a?.message.trim().replace(/\s+/g, " ") ?? "";
  const who = a?.kind ? V.who[a.kind](org) : org ? `from ${org}` : "";

  // How far along: who, name, email and message each count a quarter; sending completes it.
  const filled = [a?.kind, name, email, message].filter(Boolean).length;
  const progress = done ? 1 : filled / 4;
  const status = done ? V.recognised : progress >= 0.5 ? V.almost : V.looking;

  const whisper = !name && !who ? V.empty : `This is ${name || V.someone}${who ? `, ${who}` : ""}.`;

  // The corner marks start near the panel's edges and close in on the face as answers arrive: sideways by a share
  // of the width, up and down by a few pixels (they stay clear of the caption and the lines under the face).
  const x = `${6 + progress * 12}%`;
  const y = `${40 + progress * 16}px`;
  const corners = [
    { top: y, left: x, cls: "border-t-2 border-l-2 rounded-tl-4" },
    { top: y, right: x, cls: "border-t-2 border-r-2 rounded-tr-4" },
    { bottom: y, left: x, cls: "border-b-2 border-l-2 rounded-bl-4" },
    { bottom: y, right: x, cls: "border-b-2 border-r-2 rounded-br-4" },
  ];
  const tone = done ? "border-accent" : "border-ink-muted";
  const letters = initials(name);

  return (
    <figure
      data-theme="dark"
      aria-hidden="true"
      className="relative m-0 flex min-h-[320px] flex-1 flex-col items-center justify-center overflow-hidden rounded-4 bg-surface-100 px-24 py-64 text-center md:px-48 md:py-80 text-ink [color-scheme:dark]"
    >
      {corners.map(({ cls, ...pos }, i) => (
        <span
          key={i}
          style={pos}
          className={`absolute size-24 transition-[top,right,bottom,left,border-color] duration-500 ease-out ${cls} ${tone}`}
        />
      ))}

      <figcaption className="caption absolute top-16 left-16 flex items-center gap-8 text-ink-muted">
        {/* Static status dot (design file §1A #10: never pulsing). */}
        <span className={`block size-8 rounded-full ${done ? "bg-accent" : "bg-border"}`} />
        {V.label}
      </figcaption>

      <span
        className={`flex size-80 items-center justify-center rounded-full border-2 md:size-128 transition-colors duration-300 ease-out ${
          letters ? "border-accent" : "border-dashed border-border"
        }`}
      >
        <span className="heading-lg text-accent">{letters}</span>
      </span>

      <p className="label mt-16 text-ink-muted">{status}</p>

      <p
        className={`body-lg mt-12 flex max-w-md items-start gap-8 text-balance ${whisper === V.empty ? "text-ink-muted" : "text-ink"}`}
      >
        <Ear size={20} strokeWidth={1.75} className="mt-4 shrink-0 text-accent" />
        <span>{done ? V.sent(name.split(/\s+/)[0] ?? "") : whisper}</span>
      </p>

      {!done && (email || message) && (
        <dl className="caption mt-12 flex max-w-md flex-col gap-4 text-ink-muted">
          {email && (
            <div className="flex justify-center gap-4">
              <dt>{V.replies}</dt>
              <dd className="m-0 min-w-0 truncate text-ink">{email}</dd>
            </div>
          )}
          {message && (
            <div className="flex justify-center gap-4">
              <dt>{V.says}</dt>
              <dd className="m-0 min-w-0 text-ink">“{clip(message, 80)}”</dd>
            </div>
          )}
        </dl>
      )}
    </figure>
  );
}
