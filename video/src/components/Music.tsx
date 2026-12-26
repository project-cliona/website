import { Audio, interpolate, staticFile } from "remotion";
import { SCENES } from "../timeline";

/** Music level while the voiceover is speaking, and in the pauses between lines. */
const UNDER_VOICE = 0.2; // ≈ −14 dB
const IN_GAPS = 0.5; // ≈ −6 dB
const RAMP = 10; // frames to duck in / swell out

const speech = SCENES.map((s) => [s.start + s.voStart, s.start + s.voStart + s.voFrames] as const);

/** 0 = far from speech, 1 = speaking (with soft ramps either side). */
function speaking(frame: number) {
  let v = 0;
  for (const [a, b] of speech) {
    const x = interpolate(frame, [a - RAMP, a, b, b + RAMP], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    v = Math.max(v, x);
  }
  return v;
}

/** Background bed (scripts/music.mjs), ducked under the voiceover. */
export function Music() {
  return <Audio src={staticFile("music/bed.mp3")} volume={(f) => IN_GAPS + (UNDER_VOICE - IN_GAPS) * speaking(f)} />;
}
