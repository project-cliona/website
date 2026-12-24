/**
 * Booking page for "Schedule a meeting" (Calendly, Cal.com, ...), from
 * NEXT_PUBLIC_MEETING_URL. Unset means the meeting buttons are not shown.
 */
export const MEETING_URL = process.env.NEXT_PUBLIC_MEETING_URL?.trim() || null;
