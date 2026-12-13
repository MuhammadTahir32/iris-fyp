// Turns the original team photos (Assets/team photos/<Full Name>.<ext>) into square AVIF + WebP
// files at 320px and 640px in src/assets/team/<slug>-<size>.<ext>. Photos are cropped only, never filtered.
// Run after adding or replacing a photo:  npm run images:team
//
// Every photo gets the same framing, so the heads in the badge circles match: the eyes sit on the same line and
// the face is the same share of the circle. Face positions and sizes come from "Assets/team photos/faces.json"
// (written by scripts/measure-faces.py; see there). A new photo without an entry fails here instead of being
// cropped blind.
//
// When a photo is too tight for the framing, the crop first slides into it (sideways freely, up or down by at most
// SLIDE_Y, so eye lines stay within ~2 px on the badge); only what still doesn't fit is filled by repeating the
// photo's edge, which is invisible on a plain background and, at the corners, is hidden by the circle. A photo with
// a busy edge can set "edge": "mirror" in faces.json to reflect it instead of stretching it, and a photo that
// should keep sharp's automatic crop instead of the shared framing can set "framing": "original".
import { mkdir, readdir, readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const SRC = "Assets/team photos";
const OUT = "src/assets/team";
const SIZES = [320, 640];

/** The face (forehead to chin, see measure-faces.py) takes this share of the square's side. */
const FACE = 0.44;
/** The eye line sits this far down the square. */
const EYE_Y = 0.4;
/** How far (share of the side) the eye line may move up or down to avoid repeating a photo's edge. */
const SLIDE_Y = 0.03;

const slug = (name) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

const faces = JSON.parse(await readFile(path.join(SRC, "faces.json"), "utf8"));

/** The square to cut, in original pixels, plus how much edge to repeat on each side to make it fit. */
function frame(face, width, height) {
  const side = Math.round(face.face / (FACE * (face.scale ?? 1)));
  let left = Math.round(face.cx - side / 2);
  let top = Math.round(face.eye[1] - EYE_Y * side);
  // Slide sideways into the photo when there is room, and up or down by at most SLIDE_Y.
  if (side <= width) left = Math.min(Math.max(left, 0), width - side);
  const slide = Math.round(SLIDE_Y * side);
  if (top < 0) top = Math.min(top + slide, 0);
  else if (top + side > height) top = Math.max(top - slide, height - side);
  const pad = {
    left: Math.max(0, -left),
    top: Math.max(0, -top),
    right: Math.max(0, left + side - width),
    bottom: Math.max(0, top + side - height),
  };
  return { side, left: left + pad.left, top: top + pad.top, pad };
}

async function write(img, base, size) {
  await img
    .clone()
    .avif({ quality: 55 })
    .toFile(path.join(OUT, `${base}-${size}.avif`));
  await img
    .clone()
    .webp({ quality: 78 })
    .toFile(path.join(OUT, `${base}-${size}.webp`));
}

await mkdir(OUT, { recursive: true });
for (const file of await readdir(SRC)) {
  if (!/\.(png|jpe?g|webp)$/i.test(file)) continue;
  const name = path.parse(file).name;
  const face = faces[name];
  if (!face) throw new Error(`No face measurements for "${name}" in ${SRC}/faces.json: run scripts/measure-faces.py`);
  const base = slug(name);

  // "framing": "original" keeps sharp's automatic crop for this photo, the way it was before the shared framing.
  if (face.framing === "original") {
    for (const size of SIZES) {
      const img = sharp(path.join(SRC, file)).rotate().resize(size, size, { fit: "cover", position: "attention" });
      await write(img, base, size);
    }
    console.log("done", base, "(original framing)");
    continue;
  }

  const original = sharp(path.join(SRC, file)).rotate();
  const { width, height } = await original
    .clone()
    .metadata()
    .then((m) => (m.orientation >= 5 ? { width: m.height, height: m.width } : m));
  const { side, left, top, pad } = frame(face, width, height);
  // Two steps: sharp would otherwise apply extend after extract.
  const padded = await original
    .extend({ ...pad, extendWith: face.edge ?? "copy" })
    .flatten({ background: "#ffffff" })
    .png()
    .toBuffer();

  for (const size of SIZES) {
    await write(sharp(padded).extract({ left, top, width: side, height: side }).resize(size, size), base, size);
  }
  const repeated = Object.entries(pad).filter(([, v]) => v > 0);
  console.log(
    "done",
    base,
    repeated.length ? `(edge repeated: ${repeated.map(([k, v]) => `${k} ${v}px`).join(", ")})` : "",
  );
}
