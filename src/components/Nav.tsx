import { AnimatePresence, m } from "motion/react";
import { Menu, X } from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { CTA, NAV_DIRECT, NAV_GROUPS } from "../content/site";
import { lockScroll } from "../lib/scroll";
import { buttonPrimary } from "../lib/ui";
import { cn } from "../lib/utils";
import { AnchorLink } from "./AnchorLink";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";
import { MegaMenu, NAV_ICONS } from "./ui/mega-menu";

const DESKTOP = "(min-width: 1024px)";
const NAV_HEIGHT = 64; // space-64

/**
 * True while a hero marked `data-hero-dark` is behind the nav. The always-dark hero (R2) sets that attribute;
 * the nav then goes transparent and switches to the dark tokens so its text stays readable on the hero.
 */
function useOverDarkHero() {
  const [over, setOver] = useState(false);
  useEffect(() => {
    const update = () => {
      const hero = document.querySelector<HTMLElement>("[data-hero-dark]");
      setOver(!!hero && hero.getBoundingClientRect().bottom > NAV_HEIGHT);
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

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const overHero = useOverDarkHero();
  const menuId = useId();
  const menuButton = useRef<HTMLButtonElement>(null);
  const firstLink = useRef<HTMLAnchorElement>(null);

  // Raise the header (shadow-sm, or a border line in dark mode) once the page has scrolled.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const close = useCallback((returnFocus: boolean) => {
    setOpen(false);
    if (returnFocus) menuButton.current?.focus();
  }, []);

  // Mobile menu: lock page scroll, focus the first link, close on Escape or when the screen grows to desktop.
  useEffect(() => {
    if (!open) return;
    lockScroll(true);
    firstLink.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close(true);
    };
    const mq = window.matchMedia(DESKTOP);
    const onResize = () => mq.matches && close(false);
    window.addEventListener("keydown", onKey);
    mq.addEventListener("change", onResize);
    return () => {
      lockScroll(false);
      window.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onResize);
    };
  }, [open, close]);

  const transparent = overHero && !open;
  const mobileItems = [
    ...NAV_GROUPS.map((g) => ({ label: g.label, items: g.items })),
    { label: "", items: NAV_DIRECT },
  ];
  let linkIndex = 0;

  return (
    <header
      // Over the dark hero the header takes the dark tokens (data-theme), so text, logo and menus stay readable.
      data-theme={overHero ? "dark" : undefined}
      className={cn(
        "sticky top-0 z-50 border-b transition-[background-color,box-shadow,border-color] duration-250 ease-out",
        transparent
          ? "border-transparent bg-transparent"
          : scrolled || open
            ? "border-transparent bg-surface-100 shadow-sm dark:border-border dark:shadow-none"
            : "border-transparent bg-surface-100",
      )}
    >
      <nav aria-label="Main" className="page-x flex h-64 w-full items-center justify-between gap-16">
        <AnchorLink to="top" aria-label="I.R.I.S., back to top" className="rounded-4" onNavigate={() => setOpen(false)}>
          <Logo width={104} />
        </AnchorLink>

        <div className="hidden items-center gap-24 lg:flex">
          <MegaMenu groups={NAV_GROUPS} direct={NAV_DIRECT} />
          <div className="flex items-center gap-12">
            <ThemeToggle />
            <AnchorLink to={CTA.contact.id} className={buttonPrimary}>
              {CTA.contact.label}
            </AnchorLink>
          </div>
        </div>

        <div className="flex items-center gap-8 lg:hidden">
          <ThemeToggle />
          <button
            ref={menuButton}
            type="button"
            aria-expanded={open}
            aria-controls={menuId}
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((o) => !o)}
            className="inline-flex size-40 cursor-pointer items-center justify-center rounded-6 border border-border bg-surface-100 text-ink transition-colors duration-150 ease-out hover:bg-surface-200"
          >
            {open ? (
              <X size={20} strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Menu size={20} strokeWidth={1.75} aria-hidden="true" />
            )}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <m.div
            id={menuId}
            key="menu"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.25, ease: [0, 0, 0.2, 1] } }}
            exit={{ opacity: 0, y: -8, transition: { duration: 0.2, ease: [0.4, 0, 1, 1] } }}
            className="absolute inset-x-0 top-64 h-[calc(100dvh-64px)] overflow-y-auto border-t border-border bg-surface-100 lg:hidden"
          >
            <div className="page-x flex flex-col gap-24 py-24">
              {mobileItems.map((group) => (
                <div key={group.label || "direct"}>
                  {group.label && <p className="label pb-8 text-ink-muted">{group.label}</p>}
                  <ul className="flex flex-col">
                    {group.items.map((item) => {
                      const Icon = NAV_ICONS[item.icon];
                      const isFirst = linkIndex++ === 0;
                      return (
                        <li key={item.id} className="border-b border-border">
                          <AnchorLink
                            ref={isFirst ? firstLink : undefined}
                            to={item.id}
                            onNavigate={() => close(false)}
                            className="flex items-center gap-12 py-12 text-ink transition-colors duration-150 ease-out hover:text-accent"
                          >
                            <Icon size={20} strokeWidth={1.75} aria-hidden="true" className="shrink-0 text-accent" />
                            <span className="flex flex-col">
                              <span className="heading-xs">{item.label}</span>
                              <span className="caption text-ink-muted">{item.description}</span>
                            </span>
                          </AnchorLink>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
              <AnchorLink to={CTA.contact.id} onNavigate={() => close(false)} className={`${buttonPrimary} w-full`}>
                {CTA.contact.label}
              </AnchorLink>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </header>
  );
}
