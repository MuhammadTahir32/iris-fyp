// Encodes the "Why I.R.I.S." video (docs/REDESIGN_PLAN.md §5, "Why I.R.I.S."): Assets/video/why_iris.mp4 →
// src/assets/video/why-iris.{webm,mp4} and a poster. No audio (the section is muted), sized for the web
// (~1 MB), fast start for the MP4, and a poster showing the finished chat so the section never shows a blank box.
// Run: npm run video   (uses the ffmpeg binary from the ffmpeg-static dev dependency)
import { spawnSync } from "node:child_process";
import { mkdirSync, statSync } from "node:fs";
import ffmpeg from "ffmpeg-static";

const SRC = "Assets/video/why_iris.mp4";
const OUT = "src/assets/video";
mkdirSync(OUT, { recursive: true });

function run(args) {
  const r = spawnSync(ffmpeg, ["-hide_banner", "-loglevel", "error", "-y", ...args], { stdio: "inherit" });
  if (r.status !== 0) throw new Error(`ffmpeg failed: ${args.join(" ")}`);
}
const kb = (f) => `${Math.round(statSync(f).size / 1024)} KB`;

// 720p is enough for a full-bleed background at this bitrate; -an drops the audio track.
const SCALE = "scale=-2:720:flags=lanczos";

// WebM (VP9), constant quality, two passes.
const webm = `${OUT}/why-iris.webm`;
const vp9 = [
  "-i",
  SRC,
  "-an",
  "-vf",
  SCALE,
  "-c:v",
  "libvpx-vp9",
  "-b:v",
  "0",
  "-crf",
  "30",
  "-row-mt",
  "1",
  "-deadline",
  "good",
  "-cpu-used",
  "1",
];
run([
  ...vp9,
  "-pass",
  "1",
  "-passlogfile",
  `${OUT}/vp9`,
  "-f",
  "null",
  process.platform === "win32" ? "NUL" : "/dev/null",
]);
run([...vp9, "-pass", "2", "-passlogfile", `${OUT}/vp9`, webm]);

// MP4 (H.264) for browsers without VP9; faststart puts the index first so playback can begin at once.
const mp4 = `${OUT}/why-iris.mp4`;
run([
  "-i",
  SRC,
  "-an",
  "-vf",
  SCALE,
  "-c:v",
  "libx264",
  "-preset",
  "veryslow",
  "-crf",
  "21",
  "-profile:v",
  "high",
  "-pix_fmt",
  "yuv420p",
  "-movflags",
  "+faststart",
  mp4,
]);

// Poster: the frame at 8 s, where the whole chat is on screen, so the still (and reduced motion) carries the message.
const poster = `${OUT}/why-iris-poster.jpg`;
run(["-ss", "8", "-i", SRC, "-frames:v", "1", "-vf", SCALE, "-q:v", "4", poster]);

console.log(`why-iris.webm ${kb(webm)}, why-iris.mp4 ${kb(mp4)}, poster ${kb(poster)}`);
