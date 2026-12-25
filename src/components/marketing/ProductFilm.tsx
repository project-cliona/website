"use client";

import { useEffect, useRef } from "react";
import { preload } from "react-dom";
import { Lock } from "lucide-react";

// The first matching source wins: 1080p on tablets and up, 720p on phones.
const SOURCES = [
  { src: "/film/squalto-film-1080p.mp4", media: "(min-width: 768px)" },
  { src: "/film/squalto-film-720p.mp4" },
];
const POSTER = "/film/poster.webp";
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

type SaveDataNavigator = Navigator & { connection?: { saveData?: boolean } };

/**
 * The product film in a browser window: muted, looping, no controls. It plays
 * only while on screen, and not at all for visitors who asked for reduced
 * motion or less data (they see the poster frame).
 */
export function ProductFilm() {
  preload(POSTER, { as: "image", fetchPriority: "high" });

  const frameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    const frame = frameRef.current;
    if (!video || !frame) return;

    const reducedMotion = window.matchMedia(REDUCED_MOTION);
    const saveData = (navigator as SaveDataNavigator).connection?.saveData === true;
    let onScreen = false;

    const update = () => {
      // A refused play() (e.g. iOS Low Power Mode) just leaves the poster up.
      if (onScreen && !reducedMotion.matches && !saveData) video.play().catch(() => {});
      else video.pause();
    };

    video.muted = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting;
        update();
      },
      { threshold: 0.2 },
    );
    observer.observe(frame);
    reducedMotion.addEventListener("change", update);

    return () => {
      observer.disconnect();
      reducedMotion.removeEventListener("change", update);
      video.pause();
    };
  }, []);

  return (
    <figure className="relative isolate">
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-x-4 -bottom-8 top-16 -z-10 rounded-[48px] bg-gradient-to-b from-primary-300/60 via-violet-300/35 to-cyan-200/25 blur-3xl sm:-inset-x-10"
      />

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_40px_100px_-30px_rgb(79_70_229/0.45)] ring-1 ring-slate-900/5 sm:rounded-[20px]">
        <div
          aria-hidden
          className="relative flex h-10 items-center border-b border-slate-200/80 bg-slate-50/90 px-3.5 sm:h-11 sm:px-4"
        >
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57] sm:h-3 sm:w-3" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E] sm:h-3 sm:w-3" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#28C840] sm:h-3 sm:w-3" />
          </div>
          <div className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 rounded-md bg-white px-3 py-1 text-xs text-slate-500 ring-1 ring-slate-200">
            <Lock className="h-3 w-3" />
            squalto.com/app
          </div>
        </div>

        <div ref={frameRef} className="relative aspect-video bg-slate-100">
          <video
            ref={videoRef}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover"
            poster={POSTER}
            muted
            loop
            playsInline
            preload="none"
            disablePictureInPicture
            disableRemotePlayback
            aria-label="Squalto product film: the dashboard, contacts, campaigns, inbox, automations and analytics"
          >
            {SOURCES.map((s) => (
              <source key={s.src} src={s.src} type="video/mp4" media={s.media} />
            ))}
          </video>
        </div>
      </div>
    </figure>
  );
}
