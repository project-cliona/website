import type { BillingInterval } from "@/lib/api/billing";

export const rupees = (paise: number) =>
  `₹${(paise / 100).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

export const formatDate = (iso: string | Date | null | undefined) =>
  iso
    ? new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
    : "—";

export const INTERVAL_LABEL: Record<BillingInterval, string> = {
  month: "Monthly",
  quarter: "Quarterly",
  year: "Yearly",
};

export const PER_INTERVAL: Record<BillingInterval, string> = {
  month: "/month",
  quarter: "/quarter",
  year: "/year",
};

/** Same rule as the backend: the shortfall, or a full price when already covered. */
export const minTopUp = (pricePaise: number, balancePaise: number) => {
  const shortfall = pricePaise - balancePaise;
  return shortfall > 0 ? shortfall : pricePaise;
};

const LIMIT_LABELS: Record<string, (v: number | boolean) => string | null> = {
  whatsappNumbers: (v) => `${v} WhatsApp number${v === 1 ? "" : "s"}`,
  contacts: (v) => `${Number(v).toLocaleString("en-IN")} contacts`,
  monthlyMessages: (v) => `${Number(v).toLocaleString("en-IN")} messages / month`,
  apiAccess: (v) => (v ? "API & SDK access" : null),
};

/** What every paid plan includes. A paid plan with no limits gets this list. */
export const ALL_FEATURES = [
  "No limits on contacts, campaigns or numbers",
  "Shared team inbox",
  "Templates and broadcast campaigns",
  "Contacts, lists and CSV import",
  "Analytics and delivery reports",
  "API, SDK and integrations",
];

/** Feature bullets for a plan: its limits, or everything when it has none. */
export const describeLimits = (limits: Record<string, number | boolean>, isFree = false) => {
  const entries = Object.entries(limits);
  if (!isFree && entries.length === 0) return ALL_FEATURES;
  return entries.map(([k, v]) => LIMIT_LABELS[k]?.(v) ?? null).filter((x): x is string => Boolean(x));
};

/** Price before 18% GST (our prices are stored incl. GST). */
export const exGst = (paise: number) => Math.round(paise / 1.18 / 100) * 100; // whole rupees

/** Discount of a longer interval vs paying monthly, as a whole percent (0 if none). */
export const intervalDiscount = (monthPaise: number | undefined, paise: number | undefined, months: number) =>
  monthPaise && paise ? Math.max(0, Math.round((1 - paise / (monthPaise * months)) * 100)) : 0;
