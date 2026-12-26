// Generates one voiceover clip per scene with ElevenLabs and writes their
// durations to public/vo/durations.json (the video is timed from these).
//
//   ELEVENLABS_API_KEY=... node scripts/voiceover.mjs            # all scenes
//   ELEVENLABS_API_KEY=... node scripts/voiceover.mjs templates  # just one
//
// The key can also live in ~/.config/squalto/video.env.
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execFileSync } from "node:child_process";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const envFile = path.join(os.homedir(), ".config/squalto/video.env");
if (!process.env.ELEVENLABS_API_KEY && fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, "utf8").split("\n")) {
    const [k, ...v] = line.split("=");
    if (k === "ELEVENLABS_API_KEY") process.env[k] = v.join("=").trim();
  }
}
const key = process.env.ELEVENLABS_API_KEY;
if (!key) throw new Error("Set ELEVENLABS_API_KEY");

const { voice, scenes } = JSON.parse(fs.readFileSync(path.join(root, "voiceover.json"), "utf8"));
const outDir = path.join(root, "public/vo");
fs.mkdirSync(outDir, { recursive: true });
const only = process.argv[2];

const probe = (file) =>
  Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file]).toString().trim());

for (const [i, s] of scenes.entries()) {
  if (only && s.id !== only) continue;
  const res = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${voice.id}?output_format=mp3_44100_128`,
    {
      method: "POST",
      headers: { "xi-api-key": key, "Content-Type": "application/json" },
      body: JSON.stringify({
        text: s.text,
        model_id: voice.model,
        // Neighbouring lines keep intonation continuous across clips.
        previous_text: scenes[i - 1]?.text,
        next_text: scenes[i + 1]?.text,
        voice_settings: {
          stability: voice.stability,
          similarity_boost: voice.similarity_boost,
          style: voice.style,
          use_speaker_boost: voice.use_speaker_boost,
        },
      }),
    },
  );
  if (!res.ok) throw new Error(`${s.id}: ${res.status} ${await res.text()}`);
  const file = path.join(outDir, `${s.id}.mp3`);
  fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  console.log(`${s.id.padEnd(12)} ${probe(file).toFixed(2)}s`);
}

const durations = Object.fromEntries(
  scenes.filter((s) => fs.existsSync(path.join(outDir, `${s.id}.mp3`))).map((s) => [s.id, probe(path.join(outDir, `${s.id}.mp3`))]),
);
fs.writeFileSync(path.join(outDir, "durations.json"), JSON.stringify(durations, null, 2) + "\n");
console.log("total speech", Object.values(durations).reduce((a, b) => a + b, 0).toFixed(1) + "s");
