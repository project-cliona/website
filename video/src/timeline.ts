import durations from "../public/vo/durations.json";
import vo from "../voiceover.json";

export const FPS = 30;
export const WIDTH = 1920;
export const HEIGHT = 1080;

/** Silence before the first line, between scenes, and after the last line. */
const LEAD = 0.4;
const GAP = 0.7;
const TAIL = 2.6;

export interface SceneTiming {
  id: string;
  index: number;
  title: string;
  text: string;
  /** First frame of the scene in the full video. */
  start: number;
  /** Scene length in frames. */
  frames: number;
  /** Frame (relative to the scene) where the voiceover starts. */
  voStart: number;
  /** Voiceover length in frames. */
  voFrames: number;
}

const voDurations = durations as Record<string, number>;

export const SCENES: SceneTiming[] = (() => {
  let cursor = 0;
  return vo.scenes.map((s, i) => {
    const last = i === vo.scenes.length - 1;
    const speech = voDurations[s.id] ?? 3;
    const lead = i === 0 ? LEAD : 0;
    const frames = Math.round((lead + speech + (last ? TAIL : GAP)) * FPS);
    const timing: SceneTiming = {
      id: s.id,
      index: i,
      title: s.title,
      text: s.text,
      start: cursor,
      frames,
      voStart: Math.round(lead * FPS),
      voFrames: Math.round(speech * FPS),
    };
    cursor += frames;
    return timing;
  });
})();

export const TOTAL_FRAMES = SCENES.reduce((n, s) => n + s.frames, 0);
