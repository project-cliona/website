"use client";

import { CalendarClock } from "lucide-react";
import { Button, type ButtonProps } from "@/components/ui/Button";
import { MEETING_URL } from "@/lib/support";

/** Opens the team's booking page in a new tab. Renders nothing until MEETING_URL is configured. */
export function ScheduleMeetingButton({
  label = "Schedule a meeting",
  variant = "outline",
  ...props
}: Omit<ButtonProps, "asChild" | "children"> & { label?: string }) {
  if (!MEETING_URL) return null;

  return (
    <Button variant={variant} asChild {...props}>
      <a href={MEETING_URL} target="_blank" rel="noopener noreferrer">
        <CalendarClock className="h-4 w-4" />
        {label}
      </a>
    </Button>
  );
}
