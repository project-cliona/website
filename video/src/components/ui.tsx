import type { CSSProperties, ReactNode } from "react";
import {
  AbsoluteFill,
  Freeze,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { C, EASE, cardShadow, fontFamily } from "../theme";

/** 0→1 progress between two frames, eased. */
export const prog = (frame: number, from: number, to: number) =>
  interpolate(frame, [from, to], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE });

/** Soft entrance (spring) starting at `at`. */
export function useEnter(at: number, damping = 18) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - at, fps, config: { damping, mass: 0.7 } });
}

// ─── Background ──────────────────────────────────────────────────────────────
export function Background() {
  const frame = useCurrentFrame();
  const drift = Math.sin(frame / 90) * 40;
  return (
    <AbsoluteFill style={{ background: C.slate50, fontFamily }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(60% 55% at ${50 + drift / 20}% 0%, ${C.primary100}, transparent 70%)`,
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(79,70,229,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(79,70,229,0.06) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
          maskImage: "radial-gradient(60% 60% at 50% 30%, black, transparent)",
          WebkitMaskImage: "radial-gradient(60% 60% at 50% 30%, black, transparent)",
        }}
      />
    </AbsoluteFill>
  );
}

// ─── Browser window ──────────────────────────────────────────────────────────
export const FRAME = { width: 1440, height: 810, bar: 46, top: 168 };

export function BrowserFrame({ url, children, style }: { url: string; children: ReactNode; style?: CSSProperties }) {
  return (
    <div
      style={{
        position: "absolute",
        left: (1920 - FRAME.width) / 2,
        top: FRAME.top,
        width: FRAME.width,
        borderRadius: 22,
        overflow: "hidden",
        background: "#fff",
        boxShadow: "0 50px 120px -40px rgba(79,70,229,0.45), 0 0 0 1px rgba(15,23,42,0.08)",
        ...style,
      }}
    >
      <div
        style={{
          height: FRAME.bar,
          display: "flex",
          alignItems: "center",
          padding: "0 18px",
          gap: 8,
          background: "rgba(248,250,252,0.95)",
          borderBottom: `1px solid ${C.slate200}`,
          position: "relative",
        }}
      >
        {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
          <span key={c} style={{ width: 13, height: 13, borderRadius: 99, background: c }} />
        ))}
        <span
          style={{
            position: "absolute",
            left: "50%",
            transform: "translateX(-50%)",
            background: "#fff",
            border: `1px solid ${C.slate200}`,
            borderRadius: 8,
            padding: "4px 16px",
            fontSize: 15,
            color: C.slate500,
          }}
        >
          🔒 {url}
        </span>
      </div>
      <div style={{ position: "relative", width: FRAME.width, height: FRAME.height, overflow: "hidden", background: C.slate100 }}>
        {children}
      </div>
    </div>
  );
}

// ─── Scene title chip (above the window) ─────────────────────────────────────
export function SceneTitle({ index, title }: { index: number; title: string }) {
  const t = useEnter(4);
  if (!title) return null;
  return (
    <div
      style={{
        position: "absolute",
        top: 62,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        opacity: t,
        transform: `translateY(${(1 - t) * -16}px)`,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 14,
          background: "rgba(255,255,255,0.9)",
          border: `1px solid ${C.primary100}`,
          borderRadius: 999,
          padding: "10px 24px 10px 10px",
          boxShadow: "0 10px 30px -12px rgba(79,70,229,0.35)",
        }}
      >
        <span
          style={{
            background: C.primary600,
            color: "#fff",
            borderRadius: 999,
            padding: "6px 14px",
            fontSize: 18,
            fontWeight: 600,
            letterSpacing: 1,
          }}
        >
          {String(index).padStart(2, "0")}
        </span>
        <span style={{ fontSize: 28, fontWeight: 600, color: C.slate900, letterSpacing: -0.4 }}>{title}</span>
      </div>
    </div>
  );
}

// ─── Film clip with speed fit + freeze on the last frame ─────────────────────
export function FilmClip({ from, to, frames }: { from: number; to: number; frames: number }) {
  const { fps } = useVideoConfig();
  const frame = useCurrentFrame();
  const filmFrames = (to - from) * fps;
  const rate = Math.min(1.15, Math.max(0.6, filmFrames / frames));
  const playFrames = Math.floor(filmFrames / rate);
  const lastFilmFrame = Math.round(to * fps) - 2;
  const zoom = interpolate(frame, [0, frames], [1, 1.035]);
  const src = staticFile("film.mp4");
  return (
    <AbsoluteFill style={{ transform: `scale(${zoom})` }}>
      <Sequence durationInFrames={playFrames} layout="none">
        <OffthreadVideo src={src} trimBefore={Math.round(from * fps)} playbackRate={rate} muted style={fill} />
      </Sequence>
      {frames > playFrames && (
        <Sequence from={playFrames} layout="none">
          <Freeze frame={lastFilmFrame}>
            <OffthreadVideo src={src} muted style={fill} />
          </Freeze>
        </Sequence>
      )}
    </AbsoluteFill>
  );
}
const fill: CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" };

// ─── Screenshot with pan / zoom keyframes ────────────────────────────────────
export interface Cam {
  /** Frame at which this camera position is reached. */
  at: number;
  scale: number;
  /** Focus point in the screenshot, 0–1. */
  x: number;
  y: number;
}

/** Interpolated camera for a frame-sized viewport over an image of the frame's aspect. */
export function useCamera(cams: Cam[]) {
  const frame = useCurrentFrame();
  const at = cams.map((c) => c.at);
  const pick = (k: "scale" | "x" | "y") =>
    cams.length === 1
      ? cams[0][k]
      : interpolate(frame, at, cams.map((c) => c[k]), { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE });
  return { scale: pick("scale"), x: pick("x"), y: pick("y") };
}

/**
 * Where a point of a 1600×900 capture (CSS px) lands in the 1920×1080 video
 * for a given camera, so the cursor can hit real buttons.
 */
export function mapPoint(px: number, py: number, cam: { scale: number; x: number; y: number }) {
  const W = FRAME.width * cam.scale;
  const H = FRAME.height * cam.scale;
  const left = Math.min(0, Math.max(FRAME.width - W, FRAME.width / 2 - cam.x * W));
  const top = Math.min(0, Math.max(FRAME.height - H, FRAME.height / 2 - cam.y * H));
  return {
    x: (1920 - FRAME.width) / 2 + left + (px / 1600) * W,
    y: FRAME.top + FRAME.bar + top + (py / 900) * H,
  };
}

export function Shot({
  src,
  cams,
  imgHeightRatio = 1,
  opacity = 1,
}: {
  src: string;
  cams: Cam[];
  /** Image height / frame height (1 for a 16:9 capture). */
  imgHeightRatio?: number;
  opacity?: number;
}) {
  const { scale, x, y } = useCamera(cams);
  const W = FRAME.width * scale;
  const H = FRAME.height * imgHeightRatio * scale;
  const left = Math.min(0, Math.max(FRAME.width - W, FRAME.width / 2 - x * W));
  const top = Math.min(0, Math.max(FRAME.height - H, FRAME.height / 2 - y * H));
  return (
    <Img
      src={staticFile(src)}
      style={{ position: "absolute", left, top, width: W, height: H, opacity, objectFit: "cover" }}
    />
  );
}

// ─── Cursor ──────────────────────────────────────────────────────────────────
export interface CursorKey {
  at: number;
  x: number;
  y: number;
  click?: boolean;
}

export function Cursor({ keys, until }: { keys: CursorKey[]; /** Frame after which the cursor fades out. */ until?: number }) {
  const frame = useCurrentFrame();
  if (frame < keys[0].at - 10 || (until !== undefined && frame > until + 8)) return null;
  const at = keys.map((k) => k.at);
  const x = interpolate(frame, at, keys.map((k) => k.x), { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE });
  const y = interpolate(frame, at, keys.map((k) => k.y), { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE });
  const appear =
    interpolate(frame, [keys[0].at - 10, keys[0].at], [0, 1], { extrapolateRight: "clamp" }) *
    (until === undefined ? 1 : interpolate(frame, [until, until + 8], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const click = keys.find((k) => k.click && frame >= k.at && frame < k.at + 18);
  const r = click ? interpolate(frame - click.at, [0, 18], [6, 46]) : 0;
  const ro = click ? interpolate(frame - click.at, [0, 18], [0.5, 0]) : 0;
  const press = click ? interpolate(frame - click.at, [0, 4, 10], [1, 0.85, 1], { extrapolateRight: "clamp" }) : 1;
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity: appear, zIndex: 20 }}>
      {click && (
        <span
          style={{
            position: "absolute",
            left: -r,
            top: -r,
            width: r * 2,
            height: r * 2,
            borderRadius: 999,
            background: `rgba(79,70,229,${ro})`,
          }}
        />
      )}
      <svg width="30" height="30" viewBox="0 0 24 24" style={{ transform: `scale(${press})`, transformOrigin: "0 0", filter: "drop-shadow(0 4px 8px rgba(0,0,0,0.3))" }}>
        <path d="M4 2l16 9.5-7 1.6-3.6 6.9z" fill="#0F172A" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

// ─── Floating card ───────────────────────────────────────────────────────────
export function Float({
  at,
  x,
  y,
  width,
  children,
  from = { x: 0, y: 24 },
  dark = false,
  out,
}: {
  at: number;
  x: number;
  y: number;
  width?: number;
  children: ReactNode;
  from?: { x: number; y: number };
  dark?: boolean;
  /** Frame at which the card leaves. */
  out?: number;
}) {
  const frame = useCurrentFrame();
  const t = useEnter(at);
  const leave = out ? prog(frame, out, out + 10) : 0;
  if (frame < at) return null;
  const bob = Math.sin((frame - at) / 22) * 4;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width,
        zIndex: 15,
        opacity: t * (1 - leave),
        transform: `translate(${(1 - t) * from.x}px, ${(1 - t) * from.y + bob - leave * 12}px) scale(${0.94 + t * 0.06})`,
        background: dark ? C.waDark : "rgba(255,255,255,0.96)",
        borderRadius: 22,
        padding: dark ? 14 : 20,
        boxShadow: cardShadow,
        fontFamily,
      }}
    >
      {children}
    </div>
  );
}

/** Fades a scene in and out at its edges. */
export function SceneFade({ frames, children }: { frames: number; children: ReactNode }) {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, 9, frames - 9, frames], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const s = interpolate(frame, [0, 12], [0.985, 1], { extrapolateRight: "clamp", easing: EASE });
  return <AbsoluteFill style={{ opacity: o, transform: `scale(${s})` }}>{children}</AbsoluteFill>;
}

export const Check = ({ size = 22, color = C.primary600 }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="12" r="11" fill={color} />
    <path d="M7 12.5l3.2 3.2L17 9" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const Ticks = ({ color = "#53BDEB" }: { color?: string }) => (
  <svg width="18" height="12" viewBox="0 0 18 12" fill="none" style={{ display: "inline-block", verticalAlign: "middle" }}>
    <path d="M1 6.5l3 3L10 2.5M7 9.5l1 1 7-8" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
