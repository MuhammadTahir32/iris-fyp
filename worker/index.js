// The site is static files in dist/, served by Cloudflare Workers static assets without running this script.
// This script runs only for a request that matches no file (wrangler.jsonc: `main`), and answers 404.
//
// Why it exists: dist/_headers gives everything under /assets/ a one-year, immutable cache, which is right for
// the hashed files but was also applied to 404s. During a deploy, a new page can ask for its new stylesheet
// a moment before that file reaches every edge; the browser then cached that 404 for a year and showed the
// site without styles (seen on teamiris.dev, 2026-12-14). _headers rules don't apply to this script's
// responses, so a miss is now never cached and the next load heals.
export default {
  async fetch() {
    return new Response("Not found", {
      status: 404,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  },
};
