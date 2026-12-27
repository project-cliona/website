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

export const describeLimits = (limits: Record<string, number | boolean>) =>
  Object.entries(limits)
    .map(([k, v]) => LIMIT_LABELS[k]?.(v) ?? null)
    .filter((x): x is string => Boolean(x));
