import { useCallback, useEffect, useRef } from "react";

// Cloudflare Turnstile (spam check) for the forms. Loaded only when a form comes near the screen.
// "interaction-only": invisible unless Cloudflare decides the visitor must tick a box.
// Without VITE_TURNSTILE_SITE_KEY (local dev) it is skipped and getToken() resolves to "".

type TurnstileApi = {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string;
  reset: (id: string) => void;
  remove: (id: string) => void;
};
declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY ?? "";
export const TURNSTILE_ON = Boolean(SITE_KEY);
export const TURNSTILE_FAILED =
  "Our spam check couldn’t start on this page, so the form can’t send right now. Please try again later, or email us at manageprojectiris@gmail.com.";
export const TURNSTILE_PENDING = "Please complete the “Verify you are human” check below, then send again.";
const SCRIPT = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
let scriptPromise: Promise<TurnstileApi> | null = null;

function loadScript(): Promise<TurnstileApi> {
  scriptPromise ??= new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = SCRIPT;
    s.async = true;
    s.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error("turnstile missing")));
    s.onerror = () => {
      scriptPromise = null;
      reject(new Error("turnstile failed to load"));
    };
    document.head.appendChild(s);
  });
  return scriptPromise;
}

export function useTurnstile() {
  const container = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const token = useRef<string>("");
  const waiters = useRef<((t: string) => void)[]>([]);
  /** Set when Turnstile reports an error (e.g. 110200: this domain isn't on the widget's hostname list). */
  const failed = useRef<string | null>(null);

  // Only touches refs, so it is stable across renders.
  const setToken = useCallback((t: string) => {
    token.current = t;
    if (t) failed.current = null;
    if (t || failed.current) {
      waiters.current.forEach((w) => w(t));
      waiters.current = [];
    }
  }, []);

  const render = useCallback(async () => {
    if (!SITE_KEY || widgetId.current || !container.current) return;
    try {
      const api = await loadScript();
      if (widgetId.current || !container.current) return;
      widgetId.current = api.render(container.current, {
        sitekey: SITE_KEY,
        appearance: "interaction-only",
        size: "flexible",
        // The nearest theme: the footer is dark in both site themes.
        theme: container.current.closest("[data-theme]")?.getAttribute("data-theme") === "dark" ? "dark" : "light",
        callback: (t: string) => setToken(t),
        "expired-callback": () => setToken(""),
        "error-callback": (code: string) => {
          console.warn(
            `[Turnstile] error ${code}. See https://developers.cloudflare.com/turnstile/troubleshooting/client-side-errors/error-codes/`,
          );
          failed.current = code || "unknown";
          setToken("");
          return true; // handled: don't throw
        },
      });
    } catch {
      failed.current = "script-blocked";
      setToken("");
    }
  }, [setToken]);

  // Render when the form is within ~600px of the viewport. The container must not be display:none (e.g. Tailwind
  // `empty:hidden`): an observer never sees a hidden box, and the check would only start on the first send.
  useEffect(() => {
    const el = container.current;
    if (!SITE_KEY || !el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          void render();
        }
      },
      { rootMargin: "600px 0px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      if (widgetId.current) window.turnstile?.remove(widgetId.current);
      widgetId.current = null;
    };
  }, [render]);

  /** Resolves with a token (waits up to 10s for the check). "" when Turnstile is off, failed or timed out; see hasFailed(). */
  const getToken = useCallback(async (): Promise<string> => {
    if (!SITE_KEY) return "";
    if (token.current) return token.current;
    if (failed.current) return "";
    void render();
    return new Promise((resolve) => {
      const timer = setTimeout(() => resolve(""), 10_000);
      waiters.current.push((t) => {
        clearTimeout(timer);
        resolve(t);
      });
    });
  }, [render]);

  /** Tokens are single-use: get a fresh one after each submission. */
  const reset = useCallback(() => {
    token.current = "";
    failed.current = null;
    if (widgetId.current) window.turnstile?.reset(widgetId.current);
  }, []);

  const hasFailed = useCallback(() => failed.current !== null, []);

  return { container, getToken, reset, hasFailed };
}
