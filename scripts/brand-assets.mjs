// Generates the site's icons and link-preview image into public/ from the I.R.I.S. logo and brand fonts.
// Run after changing the logo or the share text:  npm run images:brand
//
// Outputs: favicon.svg (switches to the dark logo colours in dark browser themes), favicon.ico (32px),
// apple-touch-icon.png (180), icon-192.png, icon-512.png, icon-maskable-512.png, site.webmanifest,
// og-image.png (1200x630).
//
// Text in the share image is converted to vector outlines with opentype.js from the Fontsource files,
// so it renders in Inter Tight / Inter (design file §7) whatever fonts this machine has.
import { readFile, writeFile } from "node:fs/promises";
import opentype from "opentype.js"; // CommonJS: only a default export works in Node
import sharp from "sharp";
import wawoff2 from "wawoff2";

const OUT = "public";
// Colour values from the design tokens (design file §6.1). Raw hex is unavoidable in generated images.
const C = {
  surface100: "#ffffff",
  ink: "#0c1d1a",
  inkMuted: "#4a6f68",
  accent: "#0f7663",
  darkSurface: "#0c1d1a",
  darkInk: "#ffffff",
  darkAccent: "#28bda2",
};

// ---------- logo ----------
const logoLight = await readFile("Assets/iris-logo-light.svg", "utf8");
const logoNoMeta = logoLight.replace(/<metadata>[\s\S]*?<\/metadata>/, "");
const symbol = logoNoMeta.match(/<g id="symbol">[\s\S]*?<\/g>/)?.[0];
if (!symbol) throw new Error('Could not find <g id="symbol"> in the logo');

// Square crop around the eye symbol (it spans about x 65–279, y 66–190 in the 742x256 logo).
const SYMBOL_BOX = "52 8 240 240";

const faviconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${SYMBOL_BOX}">
<style>@media (prefers-color-scheme: dark){#lids{fill:${C.darkInk}}#pulse{fill:${C.darkAccent}}}</style>
${symbol}
</svg>
`;
await writeFile(`${OUT}/favicon.svg`, faviconSvg);

/** The symbol on a solid background, with `pad` as a fraction of the size on each side. */
async function symbolPng(size, { pad = 0.12, background = C.surface100 } = {}) {
  const inner = Math.round(size * (1 - pad * 2));
  const art = await sharp(
    Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${SYMBOL_BOX}" width="${inner}" height="${inner}">${symbol}</svg>`,
    ),
  )
    .png()
    .toBuffer();
  return sharp({ create: { width: size, height: size, channels: 4, background } })
    .composite([{ input: art, gravity: "center" }])
    .png()
    .toBuffer();
}

await writeFile(`${OUT}/apple-touch-icon.png`, await symbolPng(180, { pad: 0.1 }));
await writeFile(`${OUT}/icon-192.png`, await symbolPng(192));
await writeFile(`${OUT}/icon-512.png`, await symbolPng(512));
await writeFile(`${OUT}/icon-maskable-512.png`, await symbolPng(512, { pad: 0.22 })); // inside the maskable safe zone

// favicon.ico: an ICO container holding one 32px PNG (supported by every current browser).
{
  const png = await symbolPng(32, { pad: 0.04, background: { r: 0, g: 0, b: 0, alpha: 0 } });
  const header = Buffer.alloc(22);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(1, 4); // one image
  header.writeUInt8(32, 6); // width
  header.writeUInt8(32, 7); // height
  header.writeUInt8(0, 8); // palette
  header.writeUInt8(0, 9); // reserved
  header.writeUInt16LE(1, 10); // colour planes
  header.writeUInt16LE(32, 12); // bits per pixel
  header.writeUInt32LE(png.length, 14); // image size
  header.writeUInt32LE(22, 18); // image offset
  await writeFile(`${OUT}/favicon.ico`, Buffer.concat([header, png]));
}

await writeFile(
  `${OUT}/site.webmanifest`,
  JSON.stringify(
    {
      name: "I.R.I.S. — Identity Recognition & Interactive System",
      short_name: "I.R.I.S.",
      start_url: "/",
      display: "browser",
      background_color: C.surface100,
      theme_color: C.surface100,
      icons: [
        { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
        { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
        { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      ],
    },
    null,
    2,
  ) + "\n",
);

// ---------- share image (1200x630) ----------
async function font(path) {
  const ttf = await wawoff2.decompress(await readFile(path));
  const f = opentype.parse(Uint8Array.from(ttf).buffer);
  // opentype.js can't run some of Inter's glyph-substitution rules. Plain text needs none of them
  // (kerning lives in GPOS and is kept), so drop the substitution table.
  delete f.tables.gsub;
  return f;
}
const interTight700 = await font("node_modules/@fontsource/inter-tight/files/inter-tight-latin-700-normal.woff2");
const inter400 = await font("node_modules/@fontsource/inter/files/inter-latin-400-normal.woff2");
const inter500 = await font("node_modules/@fontsource/inter/files/inter-latin-500-normal.woff2");

/** Word-wraps `text` to `maxWidth` and returns SVG path markup, one path per line. */
function textBlock(f, text, { x, y, size, lineHeight, maxWidth, fill, letterSpacing = 0 }) {
  const opts = { letterSpacing };
  const lines = [];
  let line = "";
  for (const word of text.split(" ")) {
    const test = line ? `${line} ${word}` : word;
    if (line && f.getAdvanceWidth(test, size, opts) > maxWidth) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  const paths = lines
    .map((l, i) => f.getPath(l, x, y + i * size * lineHeight, size, opts).toPathData(2))
    .map((d) => `<path d="${d}" fill="${fill}"/>`)
    .join("");
  return { svg: paths, height: lines.length * size * lineHeight };
}

const W = 1200;
const H = 630;
const M = 96; // space-96 margin
const LOGO_W = 296;
const LOGO_H = Math.round((LOGO_W * 256) / 742);

const headline = textBlock(interTight700, "Smart glasses built to help people living with dementia recognise family.", {
  x: M,
  y: M + LOGO_H + 48 + 56,
  size: 56,
  lineHeight: 1.1,
  maxWidth: W - M * 2,
  fill: C.ink,
  letterSpacing: -0.03,
});
const sub = textBlock(inter400, "A final year project at UMT Iqbal Campus, Sialkot.", {
  x: M,
  y: M + LOGO_H + 48 + 56 + headline.height + 16,
  size: 28,
  lineHeight: 1.4,
  maxWidth: W - M * 2,
  fill: C.ink,
});
const footer = textBlock(inter500, "Assistive prototype, not a medical device.", {
  x: M,
  y: H - 64,
  size: 20,
  lineHeight: 1.3,
  maxWidth: W - M * 2,
  fill: C.inkMuted,
});

const logoData = `data:image/svg+xml;base64,${Buffer.from(logoNoMeta).toString("base64")}`;
const og = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<rect width="${W}" height="${H}" fill="${C.surface100}"/>
<image x="${M - Math.round((65 * LOGO_W) / 742)}" y="${M - 24}" width="${LOGO_W}" height="${LOGO_H}" href="${logoData}" xlink:href="${logoData}"/>
${headline.svg}
${sub.svg}
<rect x="0" y="${H - 16}" width="${W}" height="16" fill="${C.accent}"/>
${footer.svg}
</svg>`;
await sharp(Buffer.from(og)).png({ compressionLevel: 9 }).toFile(`${OUT}/og-image.png`);

console.log(
  "Wrote favicon.svg, favicon.ico, apple-touch-icon.png, icon-192/512, maskable icon, site.webmanifest, og-image.png",
);
