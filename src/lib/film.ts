// ─── Squalto product film ────────────────────────────────────────────────────
// The 47s walkthrough shown on the landing page. Chapter times match the film's
// own scene changes; the encodes have a keyframe at each start, so jumping to a
// chapter is instant.

import {
  BarChart3,
  LayoutDashboard,
  MessagesSquare,
  Send,
  Users,
  Workflow,
  type LucideIcon,
} from "lucide-react";

export const FILM = {
  /** First matching source wins: 1080p on tablets and up, 720p on phones. */
  sources: [
    { src: "/film/squalto-film-1080p.mp4", media: "(min-width: 768px)" },
    { src: "/film/squalto-film-720p.mp4" },
  ],
  poster: "/film/poster.webp",
  duration: 47.5,
};

export interface FilmChapter {
  id: string;
  label: string;
  caption: string;
  /** Seconds. */
  start: number;
  end: number;
  icon: LucideIcon;
}

// The end card (41.2s → end) is not a chapter.
export const FILM_CHAPTERS: FilmChapter[] = [
  { id: "dashboard", label: "Dashboard", caption: "Everything at a glance", start: 0, end: 5, icon: LayoutDashboard },
  { id: "contacts", label: "Contacts", caption: "Import and segment", start: 5, end: 11.7, icon: Users },
  { id: "campaigns", label: "Campaigns", caption: "From template to send", start: 11.7, end: 23.9, icon: Send },
  { id: "inbox", label: "Inbox", caption: "Every chat in one place", start: 23.9, end: 29.8, icon: MessagesSquare },
  { id: "automations", label: "Automations", caption: "Follow-ups on autopilot", start: 29.8, end: 35.8, icon: Workflow },
  { id: "analytics", label: "Analytics", caption: "Track every message", start: 35.8, end: 41.2, icon: BarChart3 },
];

export const chapterStart = (id: string) => FILM_CHAPTERS.find((c) => c.id === id)?.start ?? 0;

/** 47.5 → "0:48", 11.7 → "0:12". */
export const formatTime = (seconds: number) => {
  const s = Math.round(seconds);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

// Buttons anywhere on the page can drive the one player through a window event.
export const FILM_EVENT = "squalto:film";

export interface FilmCommand {
  /** Seconds to jump to before playing. */
  time: number;
  /** Turn the sound on (the film autoplays muted). */
  sound?: boolean;
}

export function playFilm(command: FilmCommand) {
  window.dispatchEvent(new CustomEvent<FilmCommand>(FILM_EVENT, { detail: command }));
}
