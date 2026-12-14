import {
  Footprints,
  House,
  Map as MapIcon,
  MessagesSquare,
  Orbit,
  Send,
  ShieldCheck,
  UsersRound,
  Workflow,
} from "lucide-react";
import { useEffect, useState } from "react";
import { NAV_ITEMS, type NavIcon } from "../content/site";
import { cn } from "../lib/utils";
import { AnchorLink } from "./AnchorLink";
import { ThemeToggle } from "./ThemeToggle";

// The floating pill navbar (docs/REDESIGN_PLAN.md §5, "Navbar", revised 2026-12-13), adapted from the brief's
// bottom-nav bar: a centred pill near the top of every screen. No logo and no dropdowns: every section is one tap
// away. Icons for each section; the one you're reading is highlighted and, from 768px, widens to show its name
// (a CSS grid-column transition, no animation library). A highlight means one thing only: the section you're in.
// "Get in touch" is not in that list: it sits after the divider as a dark (ink) button, its name shown from 768px,
// so it reads as an action rather than as the page you're on (issue #1). The theme toggle ends the pill. Phones
// show five sections, icons only. No border: the pill stands out by its shadow, and in dark mode by the lighter
// surface-200 against the page. It uses the dark tokens while it floats over the always-dark hero.

const ICONS: Record<NavIcon, typeof House> = {
  home: House,
  people: Footprints,
  steps: Workflow,
  orbit: Orbit,
  shield: ShieldCheck,
  chat: MessagesSquare,
  map: MapIcon,
  team: UsersRound,
  send: Send,
};

/** The sections, highlighted as you read; "Get in touch" is the button after the divider. */
const SECTIONS = NAV_ITEMS.filter((n) => !n.cta);
const CONTACT_ITEM = NAV_ITEMS.find((n) => n.cta);

const PILL_BOTTOM = 56; // the pill's lower edge: 8px from the top + 48px tall

/** The section you're reading: the last one whose top has passed 40% of the screen height. */
function useActiveSection() {
  const [active, setActive] = useState<string>(NAV_ITEMS[0]?.id ?? "top");
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const line = window.innerHeight * 0.4;
      let current = NAV_ITEMS[0]?.id ?? "top";
      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.id);
        if (el && el.getBoundingClientRect().top <= line) current = item.id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);
  return active;
}

/** True while the always-dark hero (data-hero-dark) is behind the pill; the pill then takes the dark tokens. */
function useOverDarkHero() {
  const [over, setOver] = useState(false);
  useEffect(() => {
    const update = () => {
      const hero = document.querySelector<HTMLElement>("[data-hero-dark]");
      setOver(!!hero && hero.getBoundingClientRect().bottom > PILL_BOTTOM);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  return over;
}

const item =
  "flex h-40 items-center rounded-full px-12 outline-none transition-colors duration-150 ease-out focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface-100";

export function Nav() {
  const active = useActiveSection();
  const overHero = useOverDarkHero();

  return (
    <header
      data-theme={overHero ? "dark" : undefined}
      className="pointer-events-none sticky top-0 z-50 flex h-64 items-center justify-center px-8"
    >
      <nav
        aria-label="Main"
        className="pointer-events-auto flex h-48 max-w-full items-center rounded-full bg-surface-100 p-4 text-ink shadow-md dark:bg-surface-200"
      >
        <ul className="flex items-center gap-2 md:gap-4">
          {SECTIONS.map((n) => {
            const Icon = ICONS[n.icon];
            const isActive = active === n.id;
            return (
              <li key={n.id} className={n.phone ? undefined : "max-md:hidden"}>
                <AnchorLink
                  to={n.id}
                  title={n.label}
                  aria-current={isActive ? "location" : undefined}
                  className={cn(
                    item,
                    isActive
                      ? "bg-surface-200 text-accent dark:bg-surface-100"
                      : "text-ink-muted hover:bg-surface-200 hover:text-ink dark:hover:bg-surface-100",
                  )}
                >
                  <Icon size={20} strokeWidth={1.75} aria-hidden="true" className="shrink-0" />
                  {/* The name: collapsed to zero width (still read by screen readers), widened when active. */}
                  <span
                    className={cn(
                      "grid grid-cols-[0fr] transition-[grid-template-columns] duration-250 ease-out motion-reduce:transition-none",
                      isActive && "md:grid-cols-[1fr]",
                    )}
                  >
                    <span className="min-w-0 overflow-hidden">
                      <span className="label block pl-8 whitespace-nowrap">{n.label}</span>
                    </span>
                  </span>
                </AnchorLink>
              </li>
            );
          })}
        </ul>
        <span aria-hidden="true" className="mx-8 h-24 w-[1px] shrink-0 bg-border" />
        {CONTACT_ITEM && (
          <AnchorLink
            to={CONTACT_ITEM.id}
            title={CONTACT_ITEM.label}
            aria-current={active === CONTACT_ITEM.id ? "location" : undefined}
            className={cn(
              item,
              "gap-8 bg-ink text-surface-100 hover:bg-accent hover:text-on-accent max-md:w-40 max-md:justify-center max-md:px-0",
            )}
          >
            <Send size={20} strokeWidth={1.75} aria-hidden="true" className="shrink-0" />
            <span className="label whitespace-nowrap max-md:sr-only">{CONTACT_ITEM.label}</span>
          </AnchorLink>
        )}
        <ThemeToggle
          className={cn(
            item,
            "ml-2 cursor-pointer justify-center px-0 w-40 text-ink-muted hover:bg-surface-200 hover:text-ink md:ml-4 dark:hover:bg-surface-100",
          )}
        />
      </nav>
    </header>
  );
}
