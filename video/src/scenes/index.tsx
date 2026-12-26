import type { ReactNode } from "react";
import { AbsoluteFill, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { C, cardShadow, fontFamily, gradientText } from "../theme";
import type { SceneTiming } from "../timeline";
import {
  BrowserFrame,
  Check,
  Cursor,
  FRAME,
  FilmClip,
  Float,
  SceneTitle,
  Shot,
  Ticks,
  mapPoint,
  prog,
  useEnter,
} from "../components/ui";

type P = { scene: SceneTiming };
/** Frame at a fraction of the voiceover (so visuals follow the narration). */
const vf = (s: SceneTiming, f: number) => Math.round(s.voStart + s.voFrames * f);

// ─── 1. Hook ─────────────────────────────────────────────────────────────────
export function Hook({ scene }: P) {
  const frame = useCurrentFrame();
  const bubbles = [
    { at: 8, out: false, text: "Your order #4821 has shipped 📦" },
    { at: 30, out: false, text: "Flash sale: 30% off today only 🎉" },
    { at: 52, out: true, text: "Is the blue one still in stock?" },
    { at: 76, out: false, text: "Yes! Want me to keep one aside? 🙌" },
  ];
  const onWa = vf(scene, 0.36);
  const meet = vf(scene, 0.8);
  const phoneOut = prog(frame, meet - 8, meet + 10);
  const logo = useEnter(meet);
  const word = useEnter(onWa);
  return (
    <AbsoluteFill style={{ fontFamily }}>
      {/* Phone */}
      <div
        style={{
          position: "absolute",
          left: 380,
          top: 150 + phoneOut * 40,
          width: 400,
          height: 800,
          borderRadius: 56,
          background: C.slate900,
          padding: 14,
          opacity: 1 - phoneOut,
          boxShadow: "0 60px 120px -40px rgba(79,70,229,0.6)",
          transform: `rotate(${-4 + prog(frame, 0, 60) * 4}deg)`,
        }}
      >
        <div style={{ width: "100%", height: "100%", borderRadius: 44, background: C.waDark, overflow: "hidden", display: "flex", flexDirection: "column" }}>
          <div style={{ background: C.waBubbleIn, padding: "40px 22px 18px", display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ width: 44, height: 44, borderRadius: 99, background: C.primary600, color: "#fff", display: "grid", placeItems: "center", fontWeight: 600, fontSize: 18 }}>U</span>
            <span style={{ color: C.waText, fontSize: 20, fontWeight: 600 }}>Urban Threads</span>
          </div>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "flex-end", gap: 12, padding: 18 }}>
            {bubbles.map((b) => {
              const t = prog(frame, b.at, b.at + 14);
              return (
                <div
                  key={b.text}
                  style={{
                    alignSelf: b.out ? "flex-end" : "flex-start",
                    maxWidth: "82%",
                    background: b.out ? C.primary600 : C.waBubbleIn,
                    color: C.waText,
                    fontSize: 20,
                    lineHeight: 1.35,
                    padding: "12px 16px",
                    borderRadius: 16,
                    opacity: t,
                    transform: `translateY(${(1 - t) * 20}px) scale(${0.95 + t * 0.05})`,
                  }}
                >
                  {b.text}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Words */}
      <div style={{ position: "absolute", left: 900, top: 330, width: 900, opacity: (1 - phoneOut) * word, transform: `translateY(${(1 - word) * 30}px)` }}>
        <div style={{ fontSize: 40, color: C.slate500, fontWeight: 500 }}>Where do your customers spend their day?</div>
        <div style={{ fontSize: 120, fontWeight: 700, letterSpacing: -4, lineHeight: 1.05, marginTop: 16, ...gradientText }}>On WhatsApp.</div>
      </div>

      {/* Logo */}
      {frame >= meet && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 34, opacity: logo, transform: `scale(${0.9 + logo * 0.1})` }}>
          <Img src={staticFile("logo-mark.svg")} style={{ width: 150, height: 150, borderRadius: 36, boxShadow: "0 30px 80px -20px rgba(79,70,229,0.6)" }} />
          <div style={{ fontSize: 110, fontWeight: 700, letterSpacing: -4, color: C.slate950 }}>
            Meet <span style={gradientText}>Squalto</span>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
}

// ─── 2. Onboarding ───────────────────────────────────────────────────────────
export function Onboarding({ scene }: P) {
  const frame = useCurrentFrame();
  const click = vf(scene, 0.3);
  const toGuide = click + 14;
  const camDash = { scale: 1.6, x: 0.25, y: 0.3 };
  const btn = mapPoint(366, 262, camDash);
  const guide = prog(frame, toGuide, toGuide + 12);
  const items = [
    { at: vf(scene, 0.5), label: "WhatsApp Business Account connected" },
    { at: vf(scene, 0.62), label: "Phone number registered" },
    { at: vf(scene, 0.74), label: "Webhooks live" },
  ];
  return (
    <>
      <SceneTitle index={scene.index} title={scene.title} />
      <BrowserFrame url={frame < toGuide ? "squalto.com/app" : "squalto.com/app/whatsapp/setup-guide"}>
        <Shot src="caps/dashboard.jpg" cams={[{ at: 0, scale: 1.05, x: 0.5, y: 0.3 }, { at: click - 16, ...camDash }]} opacity={1 - guide} />
        {frame >= toGuide && (
          <>
            <Sequence from={toGuide} layout="none">
              <GuidePan frames={scene.frames - toGuide} opacity={guide} />
            </Sequence>
          </>
        )}
      </BrowserFrame>
      <Cursor until={toGuide} keys={[{ at: click - 30, x: btn.x + 140, y: btn.y + 90 }, { at: click, x: btn.x, y: btn.y, click: true }, { at: click + 10, x: btn.x, y: btn.y }]} />
      <Float at={items[0].at - 6} x={1330} y={600} width={500} from={{ x: 40, y: 0 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {items.map((it) => {
            const t = prog(frame, it.at, it.at + 10);
            return (
              <div key={it.label} style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 22, color: C.slate700, fontWeight: 500 }}>
                <span style={{ transform: `scale(${t})`, display: "inline-flex", opacity: t }}>
                  <Check size={28} />
                </span>
                <span style={{ opacity: 0.4 + t * 0.6 }}>{it.label}</span>
              </div>
            );
          })}
          <div style={{ marginTop: 6, paddingTop: 14, borderTop: `1px solid ${C.slate200}`, display: "flex", justifyContent: "space-between", fontSize: 20, color: C.slate500, opacity: prog(frame, items[2].at + 10, items[2].at + 24) }}>
            <span>Ready to send</span>
            <span style={{ color: C.primary600, fontWeight: 700 }}>No developer needed</span>
          </div>
        </div>
      </Float>
    </>
  );
}

function GuidePan({ frames, opacity }: { frames: number; opacity: number }) {
  // Three consecutive captures of the setup guide, scrolled as one long page.
  const frame = useCurrentFrame();
  const shots = ["caps/setup-1.jpg", "caps/setup-2.jpg", "caps/setup-3.jpg"];
  const seg = frames / 3;
  return (
    <AbsoluteFill style={{ opacity }}>
      {shots.map((src, i) => {
        const o = i === 0 ? 1 - prog(frame, seg - 8, seg + 4) : i === 1 ? prog(frame, seg - 8, seg + 4) * (1 - prog(frame, 2 * seg - 8, 2 * seg + 4)) : prog(frame, 2 * seg - 8, 2 * seg + 4);
        const lift = interpolate(frame, [i * seg, (i + 1) * seg], [0, -30], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return (
          <Img
            key={src}
            src={staticFile(src)}
            style={{ position: "absolute", left: 0, top: lift, width: FRAME.width, height: FRAME.height, opacity: o }}
          />
        );
      })}
    </AbsoluteFill>
  );
}

// ─── Film scenes ─────────────────────────────────────────────────────────────
function FilmScene({ scene, from, to, url, children }: P & { from: number; to: number; url: string; children?: ReactNode }) {
  return (
    <>
      <SceneTitle index={scene.index} title={scene.title} />
      <BrowserFrame url={url}>
        <FilmClip from={from} to={to} frames={scene.frames} />
      </BrowserFrame>
      {children}
    </>
  );
}

export const Dashboard = ({ scene }: P) => <FilmScene scene={scene} from={0} to={5} url="squalto.com/app" />;
export const Contacts = ({ scene }: P) => <FilmScene scene={scene} from={5} to={11.7} url="squalto.com/app/whatsapp/contacts" />;
export const Automations = ({ scene }: P) => <FilmScene scene={scene} from={29.8} to={35.8} url="squalto.com/app/whatsapp/automations" />;

export function Campaigns({ scene }: P) {
  const frame = useCurrentFrame();
  const retryAt = vf(scene, 0.82);
  const delivered = prog(frame, retryAt + 30, retryAt + 40);
  return (
    <FilmScene scene={scene} from={11.7} to={23.9} url="squalto.com/app/whatsapp/sendMessage">
      <Float at={vf(scene, 0.28)} out={vf(scene, 0.78)} x={1450} y={300} width={400} dark from={{ x: 40, y: 0 }}>
        <div style={{ borderRadius: 14, overflow: "hidden", background: C.waBubbleIn }}>
          <div style={{ height: 150, background: `linear-gradient(135deg, ${C.primary500}, ${C.violet600}, #22D3EE)`, display: "flex", alignItems: "flex-end", padding: 12 }}>
            <span style={{ background: "rgba(0,0,0,0.35)", color: "#fff", borderRadius: 6, padding: "3px 8px", fontSize: 15 }}>Image</span>
          </div>
          <div style={{ padding: "12px 14px", color: C.waText, fontSize: 20, lineHeight: 1.35 }}>New arrivals are in. Take a look before they sell out.</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", borderTop: "1px solid rgba(255,255,255,0.1)", color: "#53BDEB", fontSize: 18, textAlign: "center" }}>
            <span style={{ padding: 10, borderRight: "1px solid rgba(255,255,255,0.1)" }}>Shop now</span>
            <span style={{ padding: 10 }}>Not now</span>
          </div>
        </div>
      </Float>
      <Float at={retryAt} x={1400} y={760} width={430} from={{ x: 40, y: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 21 }}>
          <span style={{ width: 44, height: 44, borderRadius: 12, display: "grid", placeItems: "center", background: delivered > 0.5 ? C.emerald50 : C.amber50, fontSize: 22 }}>
            {delivered > 0.5 ? "✓" : "↻"}
          </span>
          <div>
            <div style={{ fontWeight: 600, color: C.slate900 }}>{delivered > 0.5 ? "All 12 retried messages delivered" : "Retrying 12 failed messages…"}</div>
            <div style={{ fontSize: 17, color: C.slate500 }}>Automatic retries</div>
          </div>
        </div>
      </Float>
    </FilmScene>
  );
}

export function Inbox({ scene }: P) {
  const frame = useCurrentFrame();
  const at = vf(scene, 0.66);
  const blue = frame > at + 24;
  return (
    <FilmScene scene={scene} from={23.9} to={29.8} url="squalto.com/app/whatsapp/conversations">
      <Float at={at} x={1380} y={700} width={420} from={{ x: 40, y: 0 }}>
        <div style={{ fontSize: 17, color: C.slate500, marginBottom: 8 }}>Meera · WhatsApp</div>
        <div style={{ background: C.primary600, color: "#fff", borderRadius: 14, borderTopRightRadius: 4, padding: "12px 14px", fontSize: 20, lineHeight: 1.35 }}>
          Yes! I've put one aside for you.
          <div style={{ textAlign: "right", fontSize: 15, opacity: 0.85, marginTop: 4 }}>
            10:42 <Ticks color={blue ? "#93C5FD" : "rgba(255,255,255,0.6)"} />
          </div>
        </div>
        <div style={{ marginTop: 10, fontSize: 18, fontWeight: 600, color: blue ? C.primary600 : C.slate400 }}>{blue ? "Seen just now" : "Delivered"}</div>
      </Float>
    </FilmScene>
  );
}

export function Analytics({ scene }: P) {
  const frame = useCurrentFrame();
  const at = vf(scene, 0.6);
  const fill = prog(frame, at + 8, at + 30);
  return (
    <FilmScene scene={scene} from={35.8} to={41.2} url="squalto.com/app/whatsapp/analytics">
      <Float at={at} x={1400} y={640} width={430} from={{ x: 40, y: 0 }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 21, color: C.slate600 }}>
          <span>Number quality rating</span>
          <span style={{ fontWeight: 700, color: C.emerald600, opacity: fill }}>High</span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginTop: 14 }}>
          {["#FDA4AF", "#FCD34D", "#34D399"].map((c, i) => (
            <span key={c} style={{ height: 10, borderRadius: 99, background: C.slate100, overflow: "hidden" }}>
              <span style={{ display: "block", height: "100%", width: `${Math.min(1, Math.max(0, fill * 3 - i)) * 100}%`, background: c }} />
            </span>
          ))}
        </div>
        <div style={{ marginTop: 12, fontSize: 17, color: C.slate500 }}>In good standing with Meta</div>
      </Float>
    </FilmScene>
  );
}

// ─── 4. AI templates ─────────────────────────────────────────────────────────
export function Templates({ scene }: P) {
  const frame = useCurrentFrame();
  const tabs = [
    { at: vf(scene, 0.22), src: "caps/tpl-marketing.jpg", px: 352 },
    { at: vf(scene, 0.3), src: "caps/tpl-utility.jpg", px: 462 },
    { at: vf(scene, 0.39), src: "caps/tpl-auth.jpg", px: 586 },
  ];
  const cam = { scale: 1.35, x: 0.32, y: 0.22 };
  const pts = tabs.map((t) => mapPoint(t.px, 236, cam));
  const aiAt = vf(scene, 0.5);
  const ai = prog(frame, aiAt, aiAt + 14);
  const current = [...tabs].reverse().find((t) => frame >= t.at) ?? tabs[0];
  return (
    <>
      <SceneTitle index={scene.index} title={scene.title} />
      <BrowserFrame url="squalto.com/app/whatsapp/templates/create">
        <div style={{ opacity: 1 - ai }}>
          <Shot src={current.src} cams={[{ at: 0, scale: 1.05, x: 0.5, y: 0.3 }, { at: tabs[0].at - 20, ...cam }]} />
        </div>
        {frame >= aiAt && <AiComposer start={aiAt} scene={scene} opacity={ai} />}
      </BrowserFrame>
      {frame < aiAt && (
        <Cursor
          keys={[
            { at: tabs[0].at - 24, x: pts[0].x + 160, y: pts[0].y + 120 },
            { at: tabs[0].at, x: pts[0].x, y: pts[0].y, click: true },
            { at: tabs[1].at, x: pts[1].x, y: pts[1].y, click: true },
            { at: tabs[2].at, x: pts[2].x, y: pts[2].y, click: true },
          ]}
        />
      )}
    </>
  );
}

function AiComposer({ start, scene, opacity }: { start: number; scene: SceneTiming; opacity: number }) {
  const frame = useCurrentFrame();
  const prompt = "Tell customers their order has shipped and when it will arrive";
  const typed = Math.floor(interpolate(frame, [start + 10, vf(scene, 0.66)], [0, prompt.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const genAt = vf(scene, 0.7);
  const gen = prog(frame, genAt, genAt + 16);
  const approveAt = vf(scene, 0.9);
  const approved = frame >= approveAt;
  const pop = interpolate(frame, [approveAt, approveAt + 6, approveAt + 14], [1, 1.12, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ opacity, background: "#fff", padding: "54px 70px", fontFamily, display: "grid", gridTemplateColumns: "1fr 520px", gap: 56 }}>
      <div>
        <div style={{ fontSize: 40, fontWeight: 700, color: C.slate900, letterSpacing: -1 }}>Create Template</div>
        <div style={{ fontSize: 20, color: C.slate500, marginTop: 6 }}>Utility · Default</div>
        <div style={{ marginTop: 36, border: `2px solid ${C.primary500}`, borderRadius: 18, padding: 24, boxShadow: `0 0 0 6px ${C.primary50}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 19, fontWeight: 600, color: C.primary600 }}>✦ Write with AI</div>
          <div style={{ marginTop: 14, fontSize: 26, lineHeight: 1.4, color: C.slate900, minHeight: 74 }}>
            {prompt.slice(0, typed)}
            <span style={{ opacity: frame % 30 < 15 && typed < prompt.length ? 1 : 0, color: C.primary600 }}>|</span>
          </div>
        </div>
        <div style={{ marginTop: 28, opacity: gen, transform: `translateY(${(1 - gen) * 14}px)` }}>
          <div style={{ fontSize: 18, fontWeight: 600, color: C.slate500, letterSpacing: 1, textTransform: "uppercase" }}>Template body</div>
          <div style={{ marginTop: 10, fontSize: 24, lineHeight: 1.5, color: C.slate700, background: C.slate50, border: `1px solid ${C.slate200}`, borderRadius: 14, padding: 20 }}>
            Hi <b style={{ color: C.primary600 }}>{"{{1}}"}</b>, your order <b style={{ color: C.primary600 }}>#{"{{2}}"}</b> has shipped 📦 It arrives on <b style={{ color: C.primary600 }}>{"{{3}}"}</b>.
          </div>
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 26 }}>
        <div style={{ width: 400, borderRadius: 40, background: C.slate900, padding: 12, opacity: gen, transform: `translateY(${(1 - gen) * 24}px)`, boxShadow: cardShadow }}>
          <div style={{ background: C.waDark, borderRadius: 30, padding: "24px 18px", minHeight: 380, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
            <div style={{ background: C.waBubbleIn, borderRadius: 14, borderTopLeftRadius: 4, padding: "12px 14px", color: C.waText, fontSize: 20, lineHeight: 1.4 }}>
              Hi Meera, your order #4821 has shipped 📦 It arrives on Thursday.
              <div style={{ textAlign: "right", fontSize: 14, color: C.waMeta, marginTop: 4 }}>10:42</div>
            </div>
            <div style={{ marginTop: 6, background: C.waBubbleIn, borderRadius: 12, padding: 10, textAlign: "center", color: "#53BDEB", fontSize: 18 }}>Track order</div>
          </div>
        </div>
        <div
          style={{
            opacity: prog(frame, genAt + 20, genAt + 30),
            transform: `scale(${pop})`,
            background: approved ? C.emerald50 : C.amber50,
            color: approved ? C.emerald600 : C.amber600,
            borderRadius: 999,
            padding: "10px 22px",
            fontSize: 22,
            fontWeight: 600,
          }}
        >
          {approved ? "✓ Approved by Meta" : "● In review"}
        </div>
      </div>
    </AbsoluteFill>
  );
}

// ─── 10. Developers & Claude ─────────────────────────────────────────────────
export function Developers({ scene }: P) {
  const frame = useCurrentFrame();
  const claudeAt = vf(scene, 0.5);
  const c = prog(frame, claudeAt, claudeAt + 14);
  const reply = prog(frame, claudeAt + 34, claudeAt + 48);
  return (
    <>
      <SceneTitle index={scene.index} title={scene.title} />
      <BrowserFrame url="squalto.com/app/whatsapp/developers">
        <Shot src="caps/developers.jpg" cams={[{ at: 0, scale: 1.05, x: 0.5, y: 0.3 }, { at: claudeAt - 6, scale: 1.28, x: 0.7, y: 0.42 }]} />
      </BrowserFrame>
      {frame >= claudeAt && (
        <div
          style={{
            position: "absolute",
            left: 150,
            top: 560,
            width: 760,
            borderRadius: 26,
            background: "#FAF9F5",
            padding: 30,
            boxShadow: cardShadow,
            opacity: c,
            transform: `translateY(${(1 - c) * 30}px)`,
            fontFamily,
            zIndex: 15,
          }}
        >
          <div style={{ fontSize: 19, fontWeight: 600, color: C.slate500 }}>Claude · Squalto connected</div>
          <div style={{ marginTop: 18, marginLeft: "auto", width: "fit-content", maxWidth: "85%", background: "#EDE9E1", borderRadius: 18, padding: "14px 18px", fontSize: 23, color: C.slate900 }}>
            Send the order update template to Meera.
          </div>
          <div style={{ marginTop: 16, fontSize: 23, lineHeight: 1.45, color: C.slate700, opacity: reply, transform: `translateY(${(1 - reply) * 10}px)` }}>
            Done! I sent <b>order_update</b> to Meera through Squalto. It's been delivered <Ticks color={C.primary600} />
          </div>
        </div>
      )}
    </>
  );
}

// ─── 11. Close ───────────────────────────────────────────────────────────────
export function Close({ scene }: P) {
  const frame = useCurrentFrame();
  const a = useEnter(2);
  const b = useEnter(16);
  const btn = useEnter(30);
  const glow = 0.5 + Math.sin(frame / 12) * 0.15;
  void scene;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", fontFamily }}>
      <Img src={staticFile("logo-mark.svg")} style={{ width: 130, height: 130, borderRadius: 32, opacity: a, transform: `scale(${0.8 + a * 0.2})`, boxShadow: `0 30px 80px -20px rgba(79,70,229,${glow})` }} />
      <div style={{ marginTop: 36, fontSize: 96, fontWeight: 700, letterSpacing: -3.5, color: C.slate950, opacity: a }}>Squalto</div>
      <div style={{ marginTop: 10, fontSize: 44, fontWeight: 600, letterSpacing: -1, opacity: b, transform: `translateY(${(1 - b) * 16}px)`, ...gradientText }}>
        Everything your business needs on WhatsApp
      </div>
      <div style={{ marginTop: 52, display: "flex", alignItems: "center", gap: 28, opacity: btn, transform: `translateY(${(1 - btn) * 16}px)` }}>
        <span style={{ background: C.primary600, color: "#fff", borderRadius: 999, padding: "20px 40px", fontSize: 30, fontWeight: 600, boxShadow: "0 20px 50px -15px rgba(79,70,229,0.7)" }}>
          Start for free →
        </span>
        <span style={{ fontSize: 30, color: C.slate500, fontWeight: 500 }}>squalto.com</span>
      </div>
    </AbsoluteFill>
  );
}

export const SCENE_COMPONENTS: Record<string, (p: P) => ReactNode> = {
  hook: Hook,
  onboarding: Onboarding,
  dashboard: Dashboard,
  templates: Templates,
  contacts: Contacts,
  campaigns: Campaigns,
  inbox: Inbox,
  automations: Automations,
  analytics: Analytics,
  developers: Developers,
  close: Close,
};

