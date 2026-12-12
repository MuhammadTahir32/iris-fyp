import { AnimatePresence, m } from "motion/react";
import {
  ChevronDown,
  CirclePlay,
  Footprints,
  Map as MapIcon,
  Orbit,
  ShieldCheck,
  Smartphone,
  UsersRound,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useId, useRef, useState, type FocusEvent, type KeyboardEvent } from "react";
import type { NavGroup, NavIcon, NavItem } from "../../content/site";
import { cn } from "../../lib/utils";
import { AnchorLink } from "../AnchorLink";

// Desktop mega-menu, adapted from the "mega-menu" reference component in the redesign brief:
// hover opens a group's panel, a highlight slides between items, and the panel morphs between groups.
// Rewritten for I.R.I.S.: design tokens only, control radius (6px) for the highlight instead of a pill
// (only the One Button is round), menu radius (8px) + shadow-md for the panel, motion instead of
// framer-motion, and a full keyboard/screen-reader pattern (disclosure buttons with aria-expanded).

export const NAV_ICONS: Record<NavIcon, LucideIcon> = {
  steps: Workflow,
  orbit: Orbit,
  shield: ShieldCheck,
  people: Footprints,
  video: CirclePlay,
  map: MapIcon,
  team: UsersRound,
  phone: Smartphone,
};

const EASE_OUT = [0, 0, 0.2, 1] as const;
const CLOSE_DELAY = 150; // ms, lets the pointer travel from a trigger into its panel

type Props = {
  groups: NavGroup[];
  direct?: NavItem[];
  className?: string;
};

export function MegaMenu({ groups, direct = [], className }: Props) {
  const [open, setOpen] = useState<string | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  const root = useRef<HTMLUListElement>(null);
  const triggers = useRef<Record<string, HTMLButtonElement | null>>({});
  const uid = useId();
  const panelId = (label: string) => `${uid}-${label.replace(/\W+/g, "-")}`;

  const openNow = (label: string) => {
    window.clearTimeout(closeTimer.current);
    setOpen(label);
  };
  const closeSoon = () => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setOpen(null), CLOSE_DELAY);
  };

  // Escape closes and returns focus to the trigger; a click outside closes.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key !== "Escape") return;
      const trigger = triggers.current[open];
      setOpen(null);
      trigger?.focus();
    };
    const onDown = (e: PointerEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(null);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  // Focus leaving the whole menu (Tab past the last item) closes any open panel.
  const onBlur = (e: FocusEvent<HTMLUListElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen(null);
  };

  const onTriggerKey = (e: KeyboardEvent<HTMLButtonElement>, label: string) => {
    if (e.key !== "ArrowDown") return;
    e.preventDefault();
    openNow(label);
    requestAnimationFrame(() => document.getElementById(panelId(label))?.querySelector<HTMLElement>("a")?.focus());
  };

  const highlight = (key: string) =>
    (hover === key || open === key) && (
      <m.span
        layoutId={`${uid}-highlight`}
        aria-hidden="true"
        className="absolute inset-0 rounded-6 bg-surface-200"
        transition={{ duration: 0.25, ease: EASE_OUT }}
      />
    );

  const triggerClass =
    "label relative flex cursor-pointer items-center gap-4 rounded-6 px-12 py-8 text-ink transition-colors duration-150 ease-out";

  return (
    // Hover handlers are a mouse convenience only; the keyboard path is complete (disclosure buttons with
    // aria-expanded, ArrowDown into the panel, Escape, closing when focus leaves the menu).
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <ul
      ref={root}
      className={cn("relative flex items-center", className)}
      onPointerLeave={() => setHover(null)}
      onBlur={onBlur}
    >
      {groups.map((group) => {
        const isOpen = open === group.label;
        return (
          <li
            key={group.label}
            className="relative"
            onPointerEnter={(e) => e.pointerType === "mouse" && openNow(group.label)}
            onPointerLeave={(e) => e.pointerType === "mouse" && closeSoon()}
          >
            <button
              ref={(el) => {
                triggers.current[group.label] = el;
              }}
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId(group.label)}
              onClick={() => (isOpen ? setOpen(null) : openNow(group.label))}
              onKeyDown={(e) => onTriggerKey(e, group.label)}
              onPointerEnter={() => setHover(group.label)}
              className={triggerClass}
            >
              {highlight(group.label)}
              <span className="relative">{group.label}</span>
              <ChevronDown
                size={16}
                strokeWidth={1.75}
                aria-hidden="true"
                className={cn("relative transition-transform duration-150 ease-out", isOpen && "rotate-180")}
              />
            </button>

            <AnimatePresence>
              {isOpen && (
                <div id={panelId(group.label)} className="absolute top-full left-0 z-10 pt-8">
                  <m.div
                    layoutId={`${uid}-panel`}
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0, transition: { duration: 0.25, ease: EASE_OUT } }}
                    exit={{ opacity: 0, y: -4, transition: { duration: 0.15, ease: [0.4, 0, 1, 1] } }}
                    transition={{ duration: 0.25, ease: EASE_OUT }}
                    className="w-max min-w-[20rem] rounded-8 border border-border bg-surface-100 p-8 shadow-md"
                  >
                    <p className="label px-8 pt-8 pb-4 text-ink-muted">{group.label}</p>
                    <ul className="flex flex-col">
                      {group.items.map((item) => {
                        const Icon = NAV_ICONS[item.icon];
                        return (
                          <li key={item.id}>
                            <AnchorLink
                              to={item.id}
                              onNavigate={() => setOpen(null)}
                              className="group flex items-start gap-12 rounded-6 p-8 transition-colors duration-150 ease-out hover:bg-surface-200"
                            >
                              <span className="flex size-40 shrink-0 items-center justify-center rounded-6 border border-border text-accent transition-colors duration-150 ease-out group-hover:border-accent group-hover:bg-accent group-hover:text-on-accent">
                                <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
                              </span>
                              <span className="flex flex-col gap-2 pt-2">
                                <span className="label text-ink">{item.label}</span>
                                <span className="caption text-ink-muted">{item.description}</span>
                              </span>
                            </AnchorLink>
                          </li>
                        );
                      })}
                    </ul>
                  </m.div>
                </div>
              )}
            </AnimatePresence>
          </li>
        );
      })}

      {direct.map((item) => (
        <li key={item.id} className="relative">
          <AnchorLink to={item.id} onPointerEnter={() => setHover(item.id)} className={triggerClass}>
            {highlight(item.id)}
            <span className="relative">{item.label}</span>
          </AnchorLink>
        </li>
      ))}
    </ul>
  );
}
