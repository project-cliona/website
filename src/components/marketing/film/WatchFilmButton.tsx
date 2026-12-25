"use client";

import type { ReactNode } from "react";
import { playFilm } from "@/lib/film";

/** A button that scrolls to the landing-page film and plays it from `time`. */
export function WatchFilmButton({
  time = 0,
  sound = false,
  className,
  children,
}: {
  time?: number;
  sound?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <button type="button" className={className} onClick={() => playFilm({ time, sound })}>
      {children}
    </button>
  );
}
