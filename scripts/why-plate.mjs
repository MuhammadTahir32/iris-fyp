// The photo behind the "Why I.R.I.S." laptop scene (src/components/ui/why-scene.tsx):
// Assets/iris-plate.jpg (2048 x 1365) → src/assets/why/plate-<width>.{avif,webp} at three widths, plus a small
// pre-blurred copy for the depth-of-field layer (blurred once here, so the browser never runs a blur filter).
// Run after replacing the photo:  npm run images:why
import { mkdir } from "node:fs/promises";
import sharp from "sharp";

const SRC = "Assets/iris-plate.jpg";
const OUT = "src/assets/why";
const WIDTHS = [1024, 1600, 2048];

await mkdir(OUT, { recursive: true });
const meta = await sharp(SRC).metadata();
if (meta.width !== 2048 || meta.height !== 1365)
  throw new Error(
    `expected a 2048 x 1365 photo (the screen position depends on it), got ${meta.width} x ${meta.height}`,
  );

for (const w of WIDTHS) {
  const img = sharp(SRC).resize(w);
  await img.clone().avif({ quality: 52 }).toFile(`${OUT}/plate-${w}.avif`);
  await img.clone().webp({ quality: 76 }).toFile(`${OUT}/plate-${w}.webp`);
}
// Depth of field: the snippet blurred a full copy by 5px on screen; at 800px wide that is about 3px.
await sharp(SRC).resize(800).blur(3).webp({ quality: 60 }).toFile(`${OUT}/plate-blur.webp`);
console.log("why plate: written to", OUT);
