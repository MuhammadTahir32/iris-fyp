import { useEffect, useRef, useState } from "react";
import { lockScroll, prefersReducedMotion } from "../lib/scroll";
import { CodeRain } from "./ui/code-rain";

// The dark "Hey IRIS!" intro shown on every visit (docs/REDESIGN_PLAN.md §5, "Hero").
// A native modal <dialog>: it sits in the top layer above the nav, makes the rest of the page inert for
// keyboard and screen-reader users, and Escape acts as "Skip intro".

export const GATE_LABEL = "Hey IRIS!";
const TYPE_DELAY = 500; // ms before typing starts
const TYPE_STEP = 95; // ms per character

type Props = {
  /** instant = skip intro (no eye-opening animation). */
  onOpen: (instant: boolean) => void;
  /** Receives the <dialog> element so the hero can fade it out. */
  onDialog: (el: HTMLDialogElement | null) => void;
};

export function HeroGate({ onOpen, onDialog }: Props) {
  const local = useRef<HTMLDialogElement | null>(null);
  const button = useRef<HTMLButtonElement>(null);
  // Fully typed from the start under reduced motion (this component only renders in the browser).
  const [typed, setTyped] = useState(() => (prefersReducedMotion() ? GATE_LABEL.length : 0));

  useEffect(() => {
    const dialog = local.current;
    if (dialog && !dialog.open) dialog.showModal();
    document.documentElement.classList.add("gate-live"); // React took over: cancel the no-JS fallback timer
    lockScroll(true);
    button.current?.focus({ preventScroll: true });
    return () => lockScroll(false);
  }, []);

  // Type the label out, one character at a time.
  useEffect(() => {
    if (prefersReducedMotion()) return;
    let count = 0;
    let timer = window.setTimeout(function tick() {
      count += 1;
      setTyped(count);
      if (count < GATE_LABEL.length) timer = window.setTimeout(tick, TYPE_STEP);
    }, TYPE_DELAY);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <dialog
      ref={(el) => {
        local.current = el;
        onDialog(el);
      }}
      data-theme="dark"
      aria-label="I.R.I.S. intro"
      onCancel={(e) => {
        e.preventDefault();
        onOpen(true);
      }}
      className="fixed inset-0 m-0 h-svh max-h-none w-full max-w-none overflow-hidden border-0 bg-surface-100 p-0 text-ink backdrop:bg-transparent"
    >
      <CodeRain className="absolute inset-0" />
      <div className="relative z-10 flex h-full flex-col items-center justify-center gap-32 px-16">
        <button
          ref={button}
          type="button"
          onClick={() => onOpen(false)}
          className="heading-sm min-w-[12ch] cursor-pointer rounded-6 border border-accent bg-surface-100 px-32 py-16 gate-label text-accent transition-colors duration-150 ease-out hover:bg-surface-200"
        >
          <span aria-hidden="true">
            {GATE_LABEL.slice(0, typed)}
            <span className="gate-caret ml-2 inline-block h-[1em] w-[0.55ch] translate-y-[0.12em] bg-accent" />
          </span>
          <span className="sr-only">{GATE_LABEL} Open the I.R.I.S. site</span>
        </button>
        <button
          type="button"
          onClick={() => onOpen(true)}
          className="caption cursor-pointer rounded-4 px-8 py-4 text-ink-muted underline underline-offset-4 transition-colors duration-150 ease-out hover:text-ink"
        >
          Skip intro
        </button>
      </div>
    </dialog>
  );
}
