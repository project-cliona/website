"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { preload } from "react-dom";
import { Lock, Maximize2, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { FILM, FILM_CHAPTERS, FILM_EVENT, formatTime, type FilmCommand } from "@/lib/film";
import { cn } from "@/lib/utils";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

type SaveDataNavigator = Navigator & { connection?: { saveData?: boolean } };
type IOSVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void };

/**
 * Autoplay unless the visitor asked for less motion or less data. The server
 * assumes yes, so the play overlay only ever appears for those visitors.
 */
function useCanAutoplay() {
  return useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia(REDUCED_MOTION);
      query.addEventListener("change", onChange);
      return () => query.removeEventListener("change", onChange);
    },
    () =>
      !window.matchMedia(REDUCED_MOTION).matches &&
      !(navigator as SaveDataNavigator).connection?.saveData,
    () => true,
  );
}

/**
 * The product film in a browser window, with chapter buttons underneath.
 * Plays muted while on screen and pauses when scrolled away. WatchFilmButton
 * elsewhere on the page can jump it to a chapter (see playFilm).
 */
export function FilmPlayer() {
  preload(FILM.poster, { as: "image", fetchPriority: "high" });

  const frameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const fillRefs = useRef<(HTMLSpanElement | null)[]>([]);
  /** Set when the visitor pauses, so scrolling back doesn't restart the film. */
  const userPaused = useRef(false);

  const canAutoplay = useCanAutoplay();
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [started, setStarted] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [active, setActive] = useState(0);

  // Chapter progress is written straight to the DOM so playback doesn't re-render.
  const paint = useCallback(() => {
    const t = videoRef.current?.currentTime ?? 0;
    let current = -1;
    FILM_CHAPTERS.forEach((c, i) => {
      const done = Math.min(Math.max((t - c.start) / (c.end - c.start), 0), 1);
      fillRefs.current[i]?.style.setProperty("--p", done.toFixed(4));
      if (t >= c.start && t < c.end) current = i;
    });
    setActive(current);
  }, []);

  const play = useCallback((video: HTMLVideoElement) => {
    video.play().catch((err: unknown) => {
      // Refused outright (e.g. iOS Low Power Mode): show the play button.
      // Other rejections are just a play() interrupted by pause().
      if (err instanceof DOMException && err.name === "NotAllowedError") setBlocked(true);
    });
  }, []);

  const go = useCallback(
    (time: number, { sound = false, scroll = false } = {}) => {
      const video = videoRef.current;
      if (!video) return;
      userPaused.current = false;
      if (sound) video.muted = false;
      video.currentTime = time;
      paint();
      play(video);
      if (scroll) {
        frameRef.current?.scrollIntoView({
          behavior: window.matchMedia(REDUCED_MOTION).matches ? "auto" : "smooth",
          block: "center",
        });
      }
    },
    [paint, play],
  );

  // Autoplay muted while the film is on screen; pause when it scrolls away.
  useEffect(() => {
    const video = videoRef.current;
    const frame = frameRef.current;
    if (!canAutoplay || !video || !frame) return;
    video.muted = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (!userPaused.current) play(video);
        } else if (!video.paused) {
          video.pause();
        }
      },
      { threshold: 0.2 },
    );
    observer.observe(frame);
    return () => observer.disconnect();
  }, [canAutoplay, play]);

  // Smooth chapter progress while playing (timeupdate only fires ~4×/s).
  useEffect(() => {
    if (!playing) return;
    let frame = requestAnimationFrame(function tick() {
      paint();
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [playing, paint]);

  useEffect(() => {
    const onCommand = (e: Event) => {
      const { time, sound } = (e as CustomEvent<FilmCommand>).detail;
      go(time, { sound, scroll: true });
    };
    window.addEventListener(FILM_EVENT, onCommand);
    return () => window.removeEventListener(FILM_EVENT, onCommand);
  }, [go]);

  // Native controls only while the video itself is full screen.
  useEffect(() => {
    const onChange = () => {
      const video = videoRef.current;
      if (video) video.controls = document.fullscreenElement === video;
    };
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      userPaused.current = false;
      play(video);
    } else {
      userPaused.current = true;
      video.pause();
    }
  };

  const toggleSound = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    if (!video.muted && video.paused) {
      userPaused.current = false;
      play(video);
    }
  };

  const enterFullscreen = () => {
    const video = videoRef.current as IOSVideo | null;
    if (!video) return;
    if (video.requestFullscreen) video.requestFullscreen().catch(() => {});
    else video.webkitEnterFullscreen?.();
  };

  const showPlayButton = !started && (!canAutoplay || blocked);

  return (
    <figure className="relative isolate">
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-x-4 -bottom-8 top-16 -z-10 rounded-[48px] bg-gradient-to-b from-primary-300/60 via-violet-300/35 to-cyan-200/25 blur-3xl sm:-inset-x-10"
      />

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_40px_100px_-30px_rgb(79_70_229/0.45)] ring-1 ring-slate-900/5 sm:rounded-[20px]">
        {/* Window bar, which also holds the controls */}
        <div className="relative flex h-11 items-center justify-between gap-3 border-b border-slate-200/80 bg-slate-50/90 pl-3.5 pr-1.5 sm:pl-4 sm:pr-2">
          <div aria-hidden className="hidden items-center gap-1.5 sm:flex">
            <span className="h-3 w-3 rounded-full bg-[#FF5F57]" />
            <span className="h-3 w-3 rounded-full bg-[#FEBC2E]" />
            <span className="h-3 w-3 rounded-full bg-[#28C840]" />
          </div>
          <span className="text-xs font-medium text-slate-500 sm:hidden">
            Product tour · {formatTime(FILM.duration)}
          </span>
          <div
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 rounded-md bg-white px-3 py-1 text-xs text-slate-500 ring-1 ring-slate-200 sm:flex"
          >
            <Lock className="h-3 w-3" />
            squalto.com/app
          </div>
          <div className="flex items-center gap-0.5">
            <ControlButton onClick={toggleSound} label={muted ? "Unmute" : "Mute"} showLabel>
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </ControlButton>
            <ControlButton onClick={togglePlay} label={playing ? "Pause" : "Play"}>
              {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </ControlButton>
            <ControlButton onClick={enterFullscreen} label="Full screen">
              <Maximize2 className="h-4 w-4" />
            </ControlButton>
          </div>
        </div>

        <div ref={frameRef} className="relative aspect-video bg-slate-100">
          <video
            ref={videoRef}
            className="absolute inset-0 h-full w-full object-cover"
            poster={FILM.poster}
            muted
            loop
            playsInline
            preload="none"
            disableRemotePlayback
            aria-label="Squalto product film: the dashboard, contacts, campaigns, inbox, automations and analytics"
            onPlay={() => {
              setPlaying(true);
              setStarted(true);
              setBlocked(false);
            }}
            onPause={() => setPlaying(false)}
            onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
            onSeeked={paint}
            onTimeUpdate={paint}
          >
            {FILM.sources.map((s) => (
              <source key={s.src} src={s.src} type="video/mp4" media={s.media} />
            ))}
          </video>

          {showPlayButton && (
            <button
              type="button"
              onClick={() => go(videoRef.current?.currentTime ?? 0, { sound: true })}
              className="group absolute inset-0 grid place-items-center bg-slate-950/10 transition-colors hover:bg-slate-950/15 focus-visible:outline-none"
            >
              <span className="flex items-center gap-3 rounded-full bg-white py-2 pl-2 pr-5 text-sm font-semibold text-slate-900 shadow-e3 ring-1 ring-slate-900/5 transition-transform group-hover:scale-105 group-focus-visible:ring-4 group-focus-visible:ring-primary-300">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-primary-600 text-white">
                  <Play className="h-4 w-4 translate-x-px fill-current" />
                </span>
                Play the film
                <span className="font-normal text-slate-500">{formatTime(FILM.duration)}</span>
              </span>
            </button>
          )}
        </div>
      </div>

      <nav aria-label="Jump to a part of the film" className="mt-3 sm:mt-4">
        <ol className="grid grid-cols-3 gap-1.5 sm:grid-cols-6 sm:gap-2">
          {FILM_CHAPTERS.map((c, i) => {
            const isActive = i === active;
            return (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => go(c.start)}
                  aria-current={isActive ? "step" : undefined}
                  className={cn(
                    "group relative flex w-full flex-col gap-1 rounded-xl px-2.5 pb-2.5 pt-4 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 sm:px-3",
                    isActive ? "bg-white shadow-e2 ring-1 ring-slate-200" : "hover:bg-white/70",
                  )}
                >
                  <span
                    aria-hidden
                    className="absolute inset-x-2.5 top-2 h-[3px] overflow-hidden rounded-full bg-slate-200/80 sm:inset-x-3"
                  >
                    <span
                      ref={(el) => {
                        fillRefs.current[i] = el;
                      }}
                      className="block h-full w-full origin-left rounded-full bg-primary-600 [transform:scaleX(var(--p,0))]"
                    />
                  </span>
                  <span className="flex w-full items-center gap-1.5">
                    <c.icon
                      aria-hidden
                      className={cn(
                        "hidden h-4 w-4 shrink-0 sm:block",
                        isActive ? "text-primary-600" : "text-slate-400 group-hover:text-slate-500",
                      )}
                    />
                    <span
                      className={cn(
                        "truncate text-[13px] font-medium sm:text-sm",
                        isActive ? "text-slate-950" : "text-slate-600",
                      )}
                    >
                      {c.label}
                    </span>
                    <span className="ml-auto hidden text-xs tabular-nums text-slate-400 lg:inline">
                      {formatTime(c.start)}
                    </span>
                  </span>
                  <span className="hidden w-full truncate text-xs text-slate-500 sm:block">{c.caption}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>
    </figure>
  );
}

function ControlButton({
  onClick,
  label,
  showLabel = false,
  children,
}: {
  onClick: () => void;
  label: string;
  /** Show the label next to the icon from the sm breakpoint up. */
  showLabel?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex h-8 items-center justify-center gap-1.5 rounded-lg text-slate-600 transition-colors hover:bg-slate-200/70 hover:text-slate-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-600",
        showLabel ? "min-w-8 px-2 text-xs font-medium sm:px-2.5" : "w-8",
      )}
    >
      {children}
      {showLabel && <span className="hidden sm:inline">{label}</span>}
    </button>
  );
}
