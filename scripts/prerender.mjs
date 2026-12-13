// Runs after `vite build` (client) and `vite build --ssr` (server entry). It:
//  1. renders the page to HTML and puts it inside <div id="root"> (search engines and link previews see content,
//     and the page shows before JavaScript runs), and fails the build if that HTML links an /assets/ file that
//     wasn't built;
//  2. adds the Cloudflare Web Analytics tag if VITE_CF_ANALYTICS_TOKEN is set, and a build stamp (a hash of the
//     finished page) that src/lib/fresh.ts compares to tell an open tab that a newer deploy is live;
//  3. writes dist/_headers (security + cache headers; the CSP allows the inline theme script by its exact hash);
//  4. writes dist/sitemap.xml and dist/robots.txt for VITE_SITE_URL.
import { createHash } from "node:crypto";
import { readdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { loadEnv } from "vite";

const env = loadEnv("production", process.cwd(), "VITE_");
const SITE = (env.VITE_SITE_URL ?? "").replace(/\/$/, "");
if (!SITE) throw new Error("VITE_SITE_URL is not set (.env.production)");
const SUBMIT_ORIGIN = env.VITE_SUBMIT_URL ? new URL(env.VITE_SUBMIT_URL).origin : "";
const ANALYTICS_TOKEN = env.VITE_CF_ANALYTICS_TOKEN ?? "";

// 1. Prerender
// Normally dist-server/entry-server.js; search for entry-server*.js in case a plugin renames or moves it.
const serverEntry = (await readdir("dist-server", { recursive: true }))
  .map((f) => f.replaceAll("\\", "/"))
  .filter((f) => /(^|\/)entry-server[^/]*\.js$/.test(f))
  .sort((a, b) => a.length - b.length)[0];
if (!serverEntry) throw new Error("No entry-server*.js in dist-server: did `vite build --ssr` run?");
const { render } = await import(pathToFileURL(path.resolve("dist-server", serverEntry)).href);
if (typeof render !== "function") throw new Error(`${serverEntry} does not export render()`);
let html = await readFile("dist/index.html", "utf8");
const app = render();
if (!html.includes('<div id="root"></div>')) throw new Error('dist/index.html has no empty <div id="root">');
html = html.replace('<div id="root"></div>', `<div id="root">${app}</div>`);

// Every built file the page links to must exist: the prerender build and the client build name assets
// separately, and a mismatch once shipped a hero video URL that 404ed.
const built = new Set((await readdir("dist/assets")).map((f) => `/assets/${f}`));
const missing = [...new Set([...html.matchAll(/["'(](\/assets\/[^"')\s]+)/g)].map((m) => m[1]))].filter(
  (u) => !built.has(u),
);
if (missing.length) throw new Error(`dist/index.html links files that weren't built:\n  ${missing.join("\n  ")}`);

// 2. Analytics (cookieless; no consent banner needed)
if (ANALYTICS_TOKEN) {
  const beacon = `<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='${JSON.stringify({ token: ANALYTICS_TOKEN })}'></script>`;
  html = html.replace("</body>", `${beacon}\n</body>`);
}
// Build stamp: changes whenever anything on the page changes (copy, head, script or style names), never otherwise.
const stamp = createHash("sha256").update(html, "utf8").digest("hex").slice(0, 16);
if (!html.includes("</head>")) throw new Error("dist/index.html has no </head>");
html = html.replace("</head>", `<meta name="iris-build" content="${stamp}" />\n</head>`);
await writeFile("dist/index.html", html);

// 3. Headers. Hash every executable inline script (JSON-LD is data, not executed, so CSP ignores it).
const hashes = [
  ...html.matchAll(/<script(?![^>]*\bsrc=)(?![^>]*application\/ld\+json)[^>]*>([\s\S]*?)<\/script>/g),
].map((m) => `'sha256-${createHash("sha256").update(m[1], "utf8").digest("base64")}'`);

const csp = [
  "default-src 'self'",
  `script-src 'self' ${hashes.join(" ")} https://challenges.cloudflare.com${ANALYTICS_TOKEN ? " https://static.cloudflareinsights.com" : ""}`,
  "style-src 'self' 'unsafe-inline'", // React and Motion set inline style attributes
  "img-src 'self' data:",
  "font-src 'self'",
  `connect-src 'self'${SUBMIT_ORIGIN ? ` ${SUBMIT_ORIGIN}` : ""}${ANALYTICS_TOKEN ? " https://cloudflareinsights.com" : ""}`,
  "frame-src https://challenges.cloudflare.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join("; ");

const headers = `/*
  Content-Security-Policy: ${csp}
  Strict-Transport-Security: max-age=31536000; includeSubDomains
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()
  Cross-Origin-Opener-Policy: same-origin

/assets/*
  Cache-Control: public, max-age=31536000, immutable

/
  Cache-Control: no-cache

/index.html
  Cache-Control: no-cache
`;
await writeFile("dist/_headers", headers);

// 4. Sitemap and robots
const today = new Date().toISOString().slice(0, 10);
await writeFile(
  "dist/sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${SITE}/</loc><lastmod>${today}</lastmod></url>
</urlset>
`,
);
await writeFile("dist/robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);

await rm("dist-server", { recursive: true, force: true });
console.log(
  `Prerendered ${(app.length / 1024).toFixed(1)} KB of HTML; wrote _headers (${hashes.length} script hash), sitemap.xml, robots.txt${ANALYTICS_TOKEN ? ", analytics tag" : ""}`,
);
