import { loadFont } from "@remotion/google-fonts/Geist";
import { Easing } from "remotion";

export const { fontFamily } = loadFont("normal", { weights: ["400", "500", "600", "700"], subsets: ["latin"] });

/** Matches the website's primary scale (src/app/globals.css). */
export const C = {
  primary50: "#EEF2FF",
  primary100: "#E0E7FF",
  primary200: "#C7D2FE",
  primary300: "#A5B4FC",
  primary500: "#6366F1",
  primary600: "#4F46E5",
  primary700: "#4338CA",
  violet600: "#7C3AED",
  cyan600: "#0891B2",
  slate50: "#F8FAFC",
  slate100: "#F1F5F9",
  slate200: "#E2E8F0",
  slate400: "#94A3B8",
  slate500: "#64748B",
  slate600: "#475569",
  slate700: "#334155",
  slate900: "#0F172A",
  slate950: "#020617",
  emerald50: "#ECFDF5",
  emerald600: "#059669",
  amber50: "#FFFBEB",
  amber600: "#D97706",
  waDark: "#0B141A",
  waBubbleIn: "#202C33",
  waText: "#E9EDEF",
  waMeta: "#8696A0",
};

export const EASE = Easing.bezier(0.22, 1, 0.36, 1);
export const gradientText = {
  backgroundImage: `linear-gradient(90deg, ${C.primary600}, ${C.violet600}, ${C.cyan600})`,
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
} as const;
export const cardShadow = "0 30px 70px -25px rgba(15,23,42,0.35), 0 0 0 1px rgba(15,23,42,0.06)";
