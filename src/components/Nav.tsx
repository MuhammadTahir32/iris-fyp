import { AnimatePresence, m } from "motion/react";
import { Menu, X } from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { CTA, NAV_LINKS } from "../content/site";
import { lockScroll } from "../lib/scroll";
import { buttonPrimary, navLink } from "../lib/ui";
import { AnchorLink } from "./AnchorLink";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

const DESKTOP = "(min-width: 1024px)";

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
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

  return (
    <header
      className={`sticky top-0 z-50 border-b bg-surface-100 transition-[box-shadow,border-color] duration-150 ease-out ${
        scrolled || open ? "border-transparent shadow-sm dark:border-border dark:shadow-none" : "border-transparent"
      }`}
    >
      <nav aria-label="Main" className="mx-auto flex h-64 max-w-6xl items-center justify-between gap-16 px-16 md:px-48">
        <AnchorLink to="top" aria-label="I.R.I.S., back to top" className="rounded-4" onNavigate={() => setOpen(false)}>
          <Logo width={104} />
        </AnchorLink>

        <div className="hidden items-center gap-32 lg:flex">
          <ul className="flex items-center gap-24">
            {NAV_LINKS.map((l) => (
              <li key={l.id}>
                <AnchorLink to={l.id} className={navLink}>
                  {l.label}
                </AnchorLink>
              </li>
            ))}
          </ul>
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
            <ul className="mx-auto flex max-w-6xl flex-col px-16 py-24 md:px-48">
              {NAV_LINKS.map((l, i) => (
                <li key={l.id} className="border-b border-border">
                  <AnchorLink
                    ref={i === 0 ? firstLink : undefined}
                    to={l.id}
                    onNavigate={() => close(false)}
                    className="heading-xs block py-16 text-ink transition-colors duration-150 ease-out hover:text-accent"
                  >
                    {l.label}
                  </AnchorLink>
                </li>
              ))}
            </ul>
            <div className="mx-auto max-w-6xl px-16 md:px-48">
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
