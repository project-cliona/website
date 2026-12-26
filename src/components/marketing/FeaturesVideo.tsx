"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Play } from "lucide-react";

const BASE = "/video/squalto-features";
const CHAPTERS = [
  "Go live in minutes",
  "AI templates",
  "Contacts",
  "Bulk campaigns",
  "Team inbox",
  "Automations",
  "Analytics",
  "API & SDK",
];

/**
 * The narrated features tour. It shows a poster until the visitor presses
 * play, then plays with sound and native controls (captions included).
 */
export function FeaturesVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);

  const start = () => {
    setStarted(true);
    // Let the <video> mount, then play with sound (allowed: it follows a click).
    requestAnimationFrame(() => videoRef.current?.play().catch(() => {}));
  };

  return (
    <section className="relative isolate overflow-hidden bg-slate-50 px-6 py-20 md:py-28">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[520px] bg-[radial-gradient(50%_60%_at_50%_0%,var(--primary-100),transparent_70%)]"
      />
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-600">Product tour</p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 md:text-[44px] md:leading-[1.1]">
          See Squalto in action
        </h2>
        <p className="mt-4 text-base leading-relaxed text-slate-600">
          A two-minute walkthrough of every feature, from connecting your number to your first campaign.
        </p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="relative mx-auto mt-12 max-w-5xl md:mt-14"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute -inset-x-6 -bottom-8 top-12 -z-10 rounded-[48px] bg-gradient-to-b from-primary-300/50 via-violet-300/30 to-cyan-200/25 blur-3xl"
        />
        <div className="relative aspect-video overflow-hidden rounded-2xl bg-slate-900 shadow-[0_40px_100px_-30px_rgb(79_70_229/0.45)] ring-1 ring-slate-900/10 sm:rounded-[24px]">
          {started ? (
            <video
              ref={videoRef}
              className="absolute inset-0 h-full w-full"
              poster={`${BASE}-poster.jpg`}
              controls
              playsInline
              preload="auto"
              aria-label="Squalto product tour with voiceover"
            >
              <source src={`${BASE}-1080p.mp4`} type="video/mp4" media="(min-width: 768px)" />
              <source src={`${BASE}-720p.mp4`} type="video/mp4" />
              <track kind="captions" src={`${BASE}.en.vtt`} srcLang="en" label="English" default />
            </video>
          ) : (
            <button
              type="button"
              onClick={start}
              aria-label="Play the Squalto product tour (2 minutes, with sound)"
              className="group absolute inset-0 focus-visible:outline focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-primary-500"
            >
              <Image
                src={`${BASE}-poster.jpg`}
                alt=""
                fill
                sizes="(min-width: 1024px) 1024px, 100vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
              />
              <span className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-slate-950/25 to-transparent" />
              <span className="absolute bottom-4 left-4 flex items-center gap-3 rounded-full bg-primary-600 py-2 pl-2 pr-5 text-white shadow-[0_20px_50px_-10px_rgb(79_70_229/0.8)] transition-transform group-hover:scale-[1.03] sm:bottom-6 sm:left-6 sm:py-2.5 sm:pl-2.5 sm:pr-6">
                <span className="relative grid h-9 w-9 place-items-center rounded-full bg-white text-primary-600 sm:h-11 sm:w-11">
                  <span className="absolute inset-0 animate-ping rounded-full bg-white/50 motion-reduce:animate-none" />
                  <Play className="relative ml-0.5 h-4 w-4 fill-current sm:h-5 sm:w-5" />
                </span>
                <span className="text-left">
                  <span className="block text-sm font-semibold sm:text-base">Watch the tour</span>
                  <span className="block text-[11px] text-primary-100 sm:text-xs">2:05 · with voiceover</span>
                </span>
              </span>
            </button>
          )}
        </div>

        <ul className="mt-8 flex flex-wrap justify-center gap-2">
          {CHAPTERS.map((c) => (
            <li key={c} className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600">
              {c}
            </li>
          ))}
        </ul>
      </motion.div>
    </section>
  );
}
