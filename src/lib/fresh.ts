// Keeps an open tab on the live version of the site.
//
// The page itself is served with `Cache-Control: no-cache`, so a normal visit always checks for a newer copy. Three
// cases skip that check, and showed visitors (and the team) a version from before a push:
//  - going Back or Forward to the site, which restores the page from the browser's back/forward cache;
//  - a phone or laptop bringing back a tab that was put to sleep or restored after a restart;
//  - a tab simply left open since before the push.
// So, a few seconds after load, when the page comes back from the back/forward cache, and when the tab is shown again
// after a while away, this fetches the live page (a cheap 304 when nothing changed) and compares its build stamp
// (`<meta name="iris-build">`, written by scripts/prerender.mjs) with this page's. If they differ, it reloads, but
// never while the visitor is typing or has text in a field, so a half-written message is never lost, and only once
// the new page's stylesheet and scripts load: right after a push a new file can take a moment to reach every edge,
// and reloading into that gap once showed the site without styles (worker/index.js has the rest of that story).

const AFTER_LOAD = 5_000; // ms: after the first paint and the hero video have had the network
const AWAY = 5 * 60_000; // ms hidden before a check on return

const stampOf = (doc: Document | string) => {
  if (typeof doc !== "string") return doc.querySelector<HTMLMetaElement>('meta[name="iris-build"]')?.content ?? "";
  return /<meta name="iris-build" content="([^"]+)"/.exec(doc)?.[1] ?? "";
};

/** True when every stylesheet and script the new page links to answers 200 with the right type (checked without
 *  caching anything). The type matters: a server that answers misses with the home page would still say 200. */
async function assetsReady(html: string) {
  const urls = [...html.matchAll(/(?:href|src)="(\/assets\/[^"]+\.(?:css|js))"/g)].map((m) => m[1] ?? "");
  if (!urls.length) return false;
  const ok = await Promise.all(
    urls.map((u) =>
      fetch(u, { method: "HEAD", cache: "no-store" })
        .then((r) => r.ok && (r.headers.get("content-type") ?? "").includes(u.endsWith(".css") ? "css" : "javascript"))
        .catch(() => false),
    ),
  );
  return ok.every(Boolean);
}

/** True while the visitor is in a field or has typed into one. */
function busy() {
  const a = document.activeElement;
  if (a instanceof HTMLInputElement || a instanceof HTMLTextAreaElement || a instanceof HTMLSelectElement) return true;
  for (const el of document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("input, textarea")) {
    if (el instanceof HTMLInputElement && ["hidden", "checkbox", "radio", "button", "submit"].includes(el.type))
      continue;
    if (el.value !== el.defaultValue) return true;
  }
  return false;
}

export function watchForNewDeploy() {
  const own = stampOf(document);
  if (!own) return; // the dev server and the prerender have no stamp

  let checking = false;
  const check = async () => {
    if (checking || busy()) return;
    checking = true;
    try {
      const res = await fetch("/", { cache: "no-cache", credentials: "same-origin" });
      const html = res.ok ? await res.text() : "";
      const live = stampOf(html);
      // Not ready yet: try again at the next check (Back/Forward, or coming back to the tab).
      if (live && live !== own && (await assetsReady(html)) && !busy()) location.reload();
    } catch {
      // Offline or blocked: keep the page as it is.
    } finally {
      checking = false;
    }
  };

  window.setTimeout(check, AFTER_LOAD);
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) void check();
  });
  let hiddenAt = 0;
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) hiddenAt = Date.now();
    else if (hiddenAt && Date.now() - hiddenAt > AWAY) void check();
  });
}
