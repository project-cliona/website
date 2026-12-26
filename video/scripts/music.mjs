// Composes the background music bed (royalty-free: it's generated here) and
// writes public/music/bed.mp3. Light, optimistic synth-pop at 100 BPM:
// warm pads, soft bass, a plucked arpeggio and a gentle beat, sized to the
// video's length.
//
//   npm run video:music   (from website/)
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const durations = JSON.parse(fs.readFileSync(path.join(root, "public/vo/durations.json"), "utf8"));
const scenes = Object.keys(durations).length;
const videoSeconds = 0.4 + Object.values(durations).reduce((a, b) => a + b, 0) + 0.7 * (scenes - 1) + 2.6;

const SR = 44100;
const BPM = 100;
const BEAT = 60 / BPM;
const BAR = BEAT * 4;
const bars = Math.ceil(videoSeconds / BAR) + 1;
const N = Math.ceil((bars * BAR + 3) * SR);
const L = new Float32Array(N);
const R = new Float32Array(N);

const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);
// Cmaj7 – G6 – Am7 – Fmaj7 (I–V–vi–IV with colour tones)
const CHORDS = [
  { root: 36, notes: [48, 52, 55, 59] },
  { root: 43, notes: [47, 50, 55, 57] },
  { root: 45, notes: [48, 52, 55, 57] },
  { root: 41, notes: [45, 48, 52, 53] },
];

// Deterministic noise so every render is identical.
let seed = 7;
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;

function add(buf, start, samples, pan = 0) {
  const i0 = Math.floor(start * SR);
  const gl = Math.cos(((pan + 1) * Math.PI) / 4);
  const gr = Math.sin(((pan + 1) * Math.PI) / 4);
  for (let i = 0; i < samples.length && i0 + i < N; i++) {
    L[i0 + i] += samples[i] * gl;
    R[i0 + i] += samples[i] * gr;
  }
}

// Pad: detuned sine + soft triangle, slow attack/release, gently filtered.
function pad(freq, dur, amp) {
  const n = Math.floor(dur * SR);
  const out = new Float32Array(n);
  let lp = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const env = Math.min(1, t / 0.9) * Math.min(1, (dur - t) / 0.9);
    const tri = (f) => (2 / Math.PI) * Math.asin(Math.sin(2 * Math.PI * f * t));
    const raw = Math.sin(2 * Math.PI * freq * 0.998 * t) + Math.sin(2 * Math.PI * freq * 1.003 * t) + 0.5 * tri(freq * 2);
    lp += 0.08 * (raw - lp);
    out[i] = lp * env * amp;
  }
  return out;
}

// Pluck: a few decaying harmonics.
function pluck(freq, amp) {
  const dur = 0.9;
  const n = Math.floor(dur * SR);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const env = Math.exp(-t * 6) * Math.min(1, t / 0.004);
    out[i] =
      amp * env * (Math.sin(2 * Math.PI * freq * t) + 0.35 * Math.exp(-t * 6) * Math.sin(4 * Math.PI * freq * t) + 0.12 * Math.sin(6 * Math.PI * freq * t));
  }
  return out;
}

function bass(freq, dur, amp) {
  const n = Math.floor(dur * SR);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const env = Math.min(1, t / 0.01) * Math.exp(-t * 2.2) * Math.min(1, (dur - t) / 0.05);
    out[i] = amp * env * (Math.sin(2 * Math.PI * freq * t) + 0.25 * Math.sin(4 * Math.PI * freq * t));
  }
  return out;
}

function kick(amp) {
  const n = Math.floor(0.32 * SR);
  const out = new Float32Array(n);
  let phase = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    phase += (2 * Math.PI * (48 + 80 * Math.exp(-t * 30))) / SR;
    out[i] = amp * Math.sin(phase) * Math.exp(-t * 11);
  }
  return out;
}

function hat(amp) {
  const n = Math.floor(0.06 * SR);
  const out = new Float32Array(n);
  let prev = 0;
  for (let i = 0; i < n; i++) {
    const w = rand();
    out[i] = amp * (w - prev) * Math.exp((-i / SR) * 70); // crude high-pass
    prev = w;
  }
  return out;
}

const ARP = [0, 1, 2, 3, 2, 1, 3, 2]; // chord-tone order per 8th note
for (let b = 0; b < bars; b++) {
  const t0 = b * BAR;
  const chord = CHORDS[b % 4];
  const last = b === bars - 1;
  const intro = b < 2;
  const outroDrop = b >= bars - 2;

  // Pads overlap into the next bar for smooth chord changes.
  for (const note of chord.notes) add(L, t0, pad(hz(note), BAR + (last ? 3 : 0.9), 0.05), 0);

  if (!intro || b === 1) {
    for (const beat of [0, 1.5, 2, 3.5]) {
      if (outroDrop && beat > 0) continue;
      add(L, t0 + beat * BEAT, bass(hz(chord.root), beat % 1 ? BEAT * 0.5 : BEAT * 1.2, 0.22));
    }
  }
  if (b >= 2 && !last) {
    for (let s = 0; s < 8; s++) {
      const note = chord.notes[ARP[s]] + 24;
      add(L, t0 + s * BEAT * 0.5, pluck(hz(note), s % 2 ? 0.05 : 0.075), s % 2 ? 0.35 : -0.35);
    }
  }
  if (b >= 4 && !outroDrop) {
    for (const beat of [0, 2]) add(L, t0 + beat * BEAT, kick(0.45));
    if (b % 4 === 3) add(L, t0 + 3.5 * BEAT, kick(0.25));
    for (let s = 0; s < 8; s++) if (s % 2) add(L, t0 + s * BEAT * 0.5, hat(0.05), 0.2);
  }
}

// Normalise and write a 16-bit stereo WAV.
let peak = 0;
for (let i = 0; i < N; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
const g = 0.8 / peak;
const data = Buffer.alloc(N * 4);
for (let i = 0; i < N; i++) {
  data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i] * g)) * 32767), i * 4);
  data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i] * g)) * 32767), i * 4 + 2);
}
const header = Buffer.alloc(44);
header.write("RIFF", 0);
header.writeUInt32LE(36 + data.length, 4);
header.write("WAVEfmt ", 8);
header.writeUInt32LE(16, 16);
header.writeUInt16LE(1, 20);
header.writeUInt16LE(2, 22);
header.writeUInt32LE(SR, 24);
header.writeUInt32LE(SR * 4, 28);
header.writeUInt16LE(4, 32);
header.writeUInt16LE(16, 34);
header.write("data", 36);
header.writeUInt32LE(data.length, 40);

const outDir = path.join(root, "public/music");
fs.mkdirSync(outDir, { recursive: true });
const wav = path.join(root, "out/bed.wav");
fs.mkdirSync(path.dirname(wav), { recursive: true });
fs.writeFileSync(wav, Buffer.concat([header, data]));

// Room reverb, a touch of warmth, fade out, and a consistent loudness.
const fadeStart = Math.max(0, videoSeconds - 3.5);
execFileSync("ffmpeg", [
  "-y", "-v", "error", "-i", wav,
  "-af", [
    "aecho=0.8:0.6:60|110|170:0.25|0.18|0.12",
    "highshelf=f=6000:g=-3",
    "afade=t=in:d=1.5",
    `afade=t=out:st=${fadeStart.toFixed(2)}:d=3.5`,
    `atrim=0:${videoSeconds.toFixed(2)}`,
    "loudnorm=I=-18:TP=-2:LRA=7",
  ].join(","),
  "-ar", "44100", "-c:a", "libmp3lame", "-b:a", "192k", path.join(outDir, "bed.mp3"),
]);
console.log(`bed.mp3: ${videoSeconds.toFixed(1)}s, ${bars} bars at ${BPM} BPM`);
