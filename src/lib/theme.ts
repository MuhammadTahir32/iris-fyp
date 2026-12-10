import { useCallback, useSyncExternalStore } from "react";

export type Theme = "light" | "dark";

const STORAGE_KEY = "iris-theme";
// surface-100 per theme, for the browser toolbar. <meta> can't read CSS variables.
const META_COLOURS: Record<Theme, string> = { light: "#ffffff", dark: "#0c1d1a" };

// The single source of truth is the data-theme attribute on <html>, set before first paint by the
// inline script in index.html. Every useTheme() reads it through one store, so all toggles stay in step,
// and the prerendered HTML (always "light") hydrates cleanly before switching to the visitor's theme.

function readStored(): Theme | null {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    return v === "light" || v === "dark" ? v : null;
  } catch {
    return null;
  }
}

function current(): Theme {
  return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
}

function apply(theme: Theme, animate: boolean) {
  const root = document.documentElement;
  if (animate) {
    root.classList.add("theme-transition");
    window.setTimeout(() => root.classList.remove("theme-transition"), 200);
  }
  root.setAttribute("data-theme", theme);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", META_COLOURS[theme]);
}

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  // Follow the OS setting until the visitor picks a theme themselves.
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  const onSystem = () => {
    if (!readStored()) apply(mq.matches ? "dark" : "light", true);
  };
  mq.addEventListener("change", onSystem);

  return () => {
    observer.disconnect();
    mq.removeEventListener("change", onSystem);
  };
}

/** Light/dark theme: follows the OS until the visitor picks one, then remembers their choice. */
export function useTheme() {
  const theme = useSyncExternalStore<Theme>(subscribe, current, () => "light");

  const toggle = useCallback(() => {
    const next: Theme = current() === "dark" ? "light" : "dark";
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* storage blocked: the choice lasts for this visit only */
    }
    apply(next, true);
  }, []);

  return { theme, toggle };
}
