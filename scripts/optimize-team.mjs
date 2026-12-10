// Turns the original team photos (Assets/team photos/<Full Name>.<ext>) into square AVIF + WebP
// files at 320px and 640px in src/assets/team/<slug>-<size>.<ext>. Photos are cropped only, never filtered.
// Run after adding or replacing a photo:  npm run images:team
import { mkdir, readdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const SRC = "Assets/team photos";
const OUT = "src/assets/team";
const SIZES = [320, 640];

const slug = (name) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

await mkdir(OUT, { recursive: true });
for (const file of await readdir(SRC)) {
  if (!/\.(png|jpe?g|webp)$/i.test(file)) continue;
  const base = slug(path.parse(file).name);
  for (const size of SIZES) {
    const img = sharp(path.join(SRC, file)).rotate().resize(size, size, { fit: "cover", position: "attention" });
    await img
      .clone()
      .avif({ quality: 55 })
      .toFile(path.join(OUT, `${base}-${size}.avif`));
    await img
      .clone()
      .webp({ quality: 78 })
      .toFile(path.join(OUT, `${base}-${size}.webp`));
  }
  console.log("done", base);
}
