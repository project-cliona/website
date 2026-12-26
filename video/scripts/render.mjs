// Renders the features video and writes the web files the site uses:
//   ../public/video/squalto-features-1080p.mp4
//   ../public/video/squalto-features-720p.mp4
//   ../public/video/squalto-features-poster.jpg
//   ../public/video/squalto-features.en.vtt
//
//   npm run video:render      (from website/; REMOTION_BROWSER=/path/to/chrome to reuse a local Chrome)
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const outDir = path.join(root, "../public/video");
const master = path.join(root, "out/features-master.mp4");
fs.mkdirSync(path.dirname(master), { recursive: true });
fs.mkdirSync(outDir, { recursive: true });
const run = (cmd, args) => execFileSync(cmd, args, { cwd: root, stdio: "inherit" });

// 1. Master render
// SKIP_RENDER=1 reuses out/features-master.mp4 and only redoes the steps below.
const browser = process.env.REMOTION_BROWSER ? ["--browser-executable", process.env.REMOTION_BROWSER] : [];
if (!process.env.SKIP_RENDER) {
  // Remotion is installed in the website's node_modules; point it at this folder's assets.
  run("npx", ["remotion", "render", "src/index.ts", "Features", master, `--public-dir=${path.join(root, "public")}`, "--codec=h264", "--crf=16", "--audio-bitrate=192k", ...browser]);
}

// 2. Web encodes (fast start so playback begins before the whole file loads)
const enc = (height, crf, file) =>
  run("ffmpeg", ["-y", "-v", "error", "-i", master, "-vf", `scale=-2:${height}`, "-c:v", "libx264", "-preset", "slow", "-tune", "stillimage", "-crf", String(crf),
    "-profile:v", "high", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", path.join(outDir, file)]);
if (!process.env.SKIP_ENCODE) {
  enc(1080, 28, "squalto-features-1080p.mp4");
  enc(720, 29, "squalto-features-720p.mp4");
}

// 3. Poster: the "On WhatsApp." moment of the hook (centre stays clear for the play button)
run("ffmpeg", ["-y", "-v", "error", "-ss", "6.2", "-i", master, "-frames:v", "1", "-vf", "scale=1280:-2", "-q:v", "3",
  path.join(outDir, "squalto-features-poster.jpg")]);

// 4. Captions from the voiceover timings (each sentence timed by its share of the clip)
const { scenes } = JSON.parse(fs.readFileSync(path.join(root, "voiceover.json"), "utf8"));
const durations = JSON.parse(fs.readFileSync(path.join(root, "public/vo/durations.json"), "utf8"));
const LEAD = 0.4, GAP = 0.7, TAIL = 2.6;
const ts = (t) => {
  const ms = Math.round(t * 1000);
  const h = String(Math.floor(ms / 3600000)).padStart(2, "0");
  const m = String(Math.floor(ms / 60000) % 60).padStart(2, "0");
  const s = String(Math.floor(ms / 1000) % 60).padStart(2, "0");
  return `${h}:${m}:${s}.${String(ms % 1000).padStart(3, "0")}`;
};
let cursor = 0;
const cues = [];
scenes.forEach((s, i) => {
  const last = i === scenes.length - 1;
  const speech = durations[s.id];
  const voStart = cursor + (i === 0 ? LEAD : 0);
  const sentences = s.text.replace(/\s*\.\.\.\s*/g, " ").match(/[^.?!]+[.?!]+/g) ?? [s.text];
  const total = sentences.reduce((n, x) => n + x.length, 0);
  let t = voStart;
  for (const sentence of sentences) {
    const d = (sentence.length / total) * speech;
    cues.push(`${ts(t)} --> ${ts(t + d)}\n${sentence.trim()}`);
    t += d;
  }
  cursor += (i === 0 ? LEAD : 0) + speech + (last ? TAIL : GAP);
});
fs.writeFileSync(path.join(outDir, "squalto-features.en.vtt"), `WEBVTT\n\n${cues.join("\n\n")}\n`);

for (const f of fs.readdirSync(outDir)) console.log(f.padEnd(34), (fs.statSync(path.join(outDir, f)).size / 1e6).toFixed(2), "MB");
