"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { cn } from "@/lib/utils";

export type PricingInterval = "month" | "quarter" | "year";

export interface PricingPlan {
  code: string;
  name: string;
  isFree: boolean;
  limits: Record<string, number | boolean>;
  /** Amounts in paise, incl. 18% GST (as the billing API returns them). */
  prices: { interval: PricingInterval; amountPaise: number }[];
}

/** Used when the billing API can't be reached at build/revalidate time. Mirrors seed:billing. */
export const FALLBACK_PLANS: PricingPlan[] = [
  {
    code: "free",
    name: "Free",
    isFree: true,
    limits: { whatsappNumbers: 1, contacts: 500, monthlyMessages: 1000, apiAccess: false },
    prices: [],
  },
  {
    code: "pro",
    name: "Pro",
    isFree: false,
    limits: {},
    prices: [
      { interval: "month", amountPaise: 176900 },
      { interval: "quarter", amountPaise: 477600 },
      { interval: "year", amountPaise: 1698100 },
    ],
  },
];

const INTERVALS: { id: PricingInterval; label: string; months: number; per: string }[] = [
  { id: "month", label: "Monthly", months: 1, per: "/month" },
  { id: "quarter", label: "Quarterly", months: 3, per: "/quarter" },
  { id: "year", label: "Yearly", months: 12, per: "/year" },
];

const PRO_FEATURES = [
  "Every feature, no usage limits",
  "Unlimited contacts, campaigns and WhatsApp numbers",
  "Shared team inbox with real-time updates",
  "Templates and broadcast campaigns",
  "Contacts, lists and CSV import",
  "Analytics and delivery reports",
  "API, Node.js SDK and integrations (including Claude)",
];

const LIMIT_LABELS: Record<string, (v: number | boolean) => string | null> = {
  whatsappNumbers: (v) => `${v} WhatsApp number${v === 1 ? "" : "s"}`,
  contacts: (v) => `Up to ${Number(v).toLocaleString("en-IN")} contacts`,
  monthlyMessages: (v) => `${Number(v).toLocaleString("en-IN")} messages / month`,
  apiAccess: (v) => (v ? "API & SDK access" : null),
};

const FREE_EXTRAS = ["Official WhatsApp Business API", "Shared inbox, templates and campaigns", "No credit card needed"];

/** Prices are stored incl. GST; marketing shows the pre-GST number, like most Indian B2B SaaS. */
const exGstRupees = (paise: number) => Math.round(paise / 1.18 / 100);
const inr = (rupees: number) => `₹${rupees.toLocaleString("en-IN")}`;

export function PricingPlans({ plans = FALLBACK_PLANS }: { plans?: PricingPlan[] }) {
  const [interval, setBillingInterval] = useState<PricingInterval>("month");
  const paid = plans.find((p) => !p.isFree);
  const free = plans.find((p) => p.isFree);
  const monthly = paid?.prices.find((p) => p.interval === "month")?.amountPaise;

  const discount = (i: (typeof INTERVALS)[number]) => {
    const price = paid?.prices.find((p) => p.interval === i.id)?.amountPaise;
    if (!monthly || !price || i.months === 1) return 0;
    return Math.max(0, Math.round((1 - price / (monthly * i.months)) * 100));
  };

  const current = INTERVALS.find((i) => i.id === interval)!;
  const price = paid?.prices.find((p) => p.interval === interval)?.amountPaise;

  return (
    <div className="mx-auto max-w-4xl">
      {/* Interval toggle */}
      <div className="flex justify-center">
        <div role="tablist" aria-label="Billing interval" className="inline-flex rounded-full border border-gray-200 bg-white p-1 shadow-sm">
          {INTERVALS.map((i) => {
            const off = discount(i);
            return (
              <button
                key={i.id}
                role="tab"
                type="button"
                aria-selected={interval === i.id}
                onClick={() => setBillingInterval(i.id)}
                className={cn(
                  "rounded-full px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600",
                  interval === i.id ? "bg-primary-600 text-white" : "text-gray-600 hover:text-gray-900"
                )}
              >
                {i.label}
                {off > 0 && (
                  <span
                    className={cn(
                      "ml-1.5 rounded-full px-1.5 py-0.5 text-[11px] font-bold",
                      interval === i.id ? "bg-white/20 text-white" : "bg-primary-50 text-primary-700"
                    )}
                  >
                    −{off}%
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {/* Free */}
        {free && (
          <div className="flex flex-col rounded-2xl border border-gray-200 bg-white p-7 shadow-sm">
            <h3 className="text-lg font-bold text-gray-950">{free.name}</h3>
            <p className="mt-1 text-sm text-gray-600">Try Squalto on your own WhatsApp number.</p>
            <div className="mt-6 flex items-end gap-1">
              <span className="text-5xl font-extrabold tracking-tight text-gray-950">₹0</span>
              <span className="mb-1.5 text-sm text-gray-500">forever</span>
            </div>
            <p className="mt-1 h-5 text-xs text-gray-500" />
            <ul className="mt-7 flex flex-1 flex-col gap-3">
              {[
                ...Object.entries(free.limits).map(([k, v]) => LIMIT_LABELS[k]?.(v) ?? null),
                ...FREE_EXTRAS,
              ]
                .filter((x): x is string => Boolean(x))
                .map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5 text-sm text-gray-700">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary-600" />
                    {feat}
                  </li>
                ))}
            </ul>
            <Link
              href="/auth/signup"
              className="mt-8 inline-flex items-center justify-center gap-2 rounded-full border border-primary-600 px-5 py-3 text-sm font-semibold text-primary-700 transition-colors hover:bg-primary-50"
            >
              Start for free
            </Link>
          </div>
        )}

        {/* Pro */}
        {paid && price && (
          <div className="relative flex flex-col rounded-2xl border border-primary-600 bg-primary-600 p-7 text-white shadow-primary-glow">
            <span className="absolute -top-3 left-7 rounded-full bg-white px-3 py-1 text-xs font-bold text-primary-700 shadow">
              Everything included
            </span>
            <h3 className="text-lg font-bold">{paid.name}</h3>
            <p className="mt-1 text-sm text-white/80">All of Squalto for your business, with no limits.</p>
            <div className="mt-6 flex items-end gap-1">
              <span className="text-5xl font-extrabold tracking-tight">{inr(exGstRupees(price))}</span>
              <span className="mb-1.5 text-sm text-white/75">{current.per} + GST</span>
            </div>
            <p className="mt-1 h-5 text-xs text-white/75">
              {current.months > 1
                ? `${inr(Math.round(exGstRupees(price) / current.months))}/month, billed ${current.label.toLowerCase()} · `
                : ""}
              {inr(price / 100)} incl. 18% GST
            </p>
            <ul className="mt-7 flex flex-1 flex-col gap-3">
              {PRO_FEATURES.map((feat) => (
                <li key={feat} className="flex items-start gap-2.5 text-sm text-white/95">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-white" />
                  {feat}
                </li>
              ))}
            </ul>
            <Link
              href="/auth/signup"
              className="mt-8 inline-flex items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-primary-700 transition-colors hover:bg-primary-50"
            >
              Get started with {paid.name}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <p className="mt-3 text-center text-xs text-white/75">
              Already on Squalto?{" "}
              <Link href="/app/billing" className="font-semibold text-white underline-offset-2 hover:underline">
                Upgrade from Billing
              </Link>
            </p>
          </div>
        )}
      </div>

      <p className="mx-auto mt-8 max-w-2xl text-center text-xs leading-relaxed text-gray-500">
        Pay from your Squalto wallet: top up whenever you like, and the plan price is deducted on each renewal date.
        Meta&apos;s own WhatsApp message fees are separate.
      </p>
    </div>
  );
}
