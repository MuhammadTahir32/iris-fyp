// Hero video: Assets/videos/iris-hero-eye-v2-loop.webm (1920 x 1080, 24 fps, 12 s, VP9, no sound) →
// src/assets/hero/. Needs ffmpeg on the PATH. Run with `npm run video:hero` after replacing the source.
//
//   eye-wide.webm   laptops and up (1920 x 1080): every edge fades into the dark surface-100 (#0c1d1a), so the
//   eye-wide.mp4    video can sit anywhere in the hero with no visible edge
//   eye-band.webm   phones and tablets: cropped to 5:4 around the eye (960 x 768), the bottom 30% fading into
//   eye-band.mp4    surface-100, so the band meets the page below with no edge
//
// The fades are baked into the video because CSS gradients are banned (docs/finalized_iris_design.md §1A #11).
// The .mp4 files are H.264 copies for browsers without VP9.
import { execFileSync } from "node:child_process";
import { mkdirSync, statSync } from "node:fs";

const SRC = "Assets/videos/iris-hero-eye-v2-loop.webm";
const OUT = "src/assets/hero";
// Dark --surface-100 (#0c1d1a) as BT.709 limited-range YUV: the 8-bit value that decodes closest to it (13, 29, 26).
const BG = { y: 38, u: 128, v: 121 };

mkdirSync(OUT, { recursive: true });

// Mix each plane towards the background by the weight that `weight` leaves in ld(1): 0 = video, 1 = background.
// Done in YUV, the video's own colours, so no RGB round trip can shift the background by a level.
const mix = (weight) => {
  const plane = (p, target) => `${weight};${p}(X,Y)*(1-ld(1))+${target}*ld(1)`;
  return `format=yuv444p,geq=lum='${plane("lum", BG.y)}':cb='${plane("cb", BG.u)}':cr='${plane("cr", BG.v)}',format=yuv420p`;
};
// smoothstep(t) of a 0-1 value stored in register n
const smooth = (n) => `ld(${n})*ld(${n})*(3-2*ld(${n}))`;

// Wide: fade 16% in from the left and right edges and 20% in from the top and bottom.
const EDGES = [
  "st(2,clip(min(X,W-X)/(W*0.16),0,1))",
  "st(3,clip(min(Y,H-Y)/(H*0.2),0,1))",
  `st(1,1-(${smooth(2)})*(${smooth(3)}))`,
].join(";");
// Band: 5:4 around the eye (it sits right of centre in the source), fading over the bottom 30%.
const BOTTOM = ["st(2,clip((Y-H*0.7)/(H*0.3),0,1))", `st(1,${smooth(2)})`].join(";");

const WIDE = mix(EDGES);
const BAND = ["crop=1350:1080:570:0", "scale=960:768", mix(BOTTOM)].join(",");

// Tag the files BT.709 so every browser decodes the background value above to the page colour (an untagged file
// may be read as BT.601, which would show the faded edges as a faint box).
const COLOUR = ["-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv"];
const VP9 = ["-c:v", "libvpx-vp9", "-b:v", "0", "-row-mt", "1", "-deadline", "good", "-cpu-used", "2"];
const H264 = ["-c:v", "libx264", "-preset", "slow", "-pix_fmt", "yuv420p", "-movflags", "+faststart"];

const ffmpeg = (args, out) => {
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", SRC, "-an", ...args, ...COLOUR, `${OUT}/${out}`], {
    stdio: "inherit",
  });
  console.log(`${out}: ${Math.round(statSync(`${OUT}/${out}`).size / 1024)} KB`);
};

ffmpeg(["-vf", WIDE, ...VP9, "-crf", "36"], "eye-wide.webm");
ffmpeg(["-vf", WIDE, ...H264, "-crf", "28", "-tune", "grain"], "eye-wide.mp4");
ffmpeg(["-vf", BAND, ...VP9, "-crf", "40"], "eye-band.webm");
ffmpeg(["-vf", BAND, ...H264, "-crf", "27"], "eye-band.mp4");
