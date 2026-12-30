import type { Metadata } from "next";
import { ChevronRight } from "lucide-react";
import { MarketingNav } from "@/components/marketing/MarketingNav";
import { MarketingFooter } from "@/components/marketing/MarketingFooter";
import { FALLBACK_PLANS, PricingPlans, type PricingPlan } from "@/components/marketing/PricingPlans";
import { C } from "@/lib/marketing";

export const metadata: Metadata = {
  title: "Pricing — Free and Pro plans | Squalto",
  description:
    "Simple pricing for WhatsApp Business messaging. Start free, or get every feature with Pro from ₹1,499/month + GST. Monthly, quarterly and yearly billing.",
};

/** Live plans from the billing API (refreshed hourly), falling back to the built-in catalogue. */
async function getPlans(): Promise<PricingPlan[]> {
  const base = process.env.NEXT_PUBLIC_API_URL;
  if (!base) return FALLBACK_PLANS;
  try {
    const res = await fetch(`${base}/billing/plans`, { next: { revalidate: 3600 } });
    if (!res.ok) return FALLBACK_PLANS;
    const plans = (await res.json())?.result?.plans as PricingPlan[] | undefined;
    return plans?.some((p) => !p.isFree && p.prices.length) ? plans : FALLBACK_PLANS;
  } catch {
    return FALLBACK_PLANS;
  }
}

const FAQS = [
  {
    q: "What's included in Pro?",
    a: "Everything in Squalto, with no usage limits: unlimited contacts, campaigns and WhatsApp numbers, the shared team inbox, templates, analytics and delivery reports, and the API, SDK and integrations.",
  },
  {
    q: "Is the Free plan really free?",
    a: "Yes. Free has no time limit and needs no credit card. You can connect your WhatsApp number and try Squalto with up to 500 contacts and 1,000 messages a month, then move to Pro whenever you're ready.",
  },
  {
    q: "How does paying from the wallet work?",
    a: "You top up your Squalto wallet, and the Pro price is deducted on each renewal date. We email you and show a reminder in the app a week before if your balance is short. If it doesn't cover the renewal, your plan pauses and restarts the moment you top up. Wallet balance never expires and is non-refundable.",
  },
  {
    q: "Do prices include GST?",
    a: "Prices are shown before GST. 18% GST is added at checkout, so Pro costs ₹1,769 a month including GST. Quarterly billing saves 10% and yearly saves 20%.",
  },
  {
    q: "Do I pay for WhatsApp messages separately?",
    a: "Yes. Meta charges its own fees for WhatsApp messages, separately from your Squalto plan.",
  },
  {
    q: "Is there a lock-in?",
    a: "No. Pro only renews from money you've added to your wallet. If you don't want to continue, simply don't top up: when your balance doesn't cover the next renewal, your account moves to Free limits and your data stays.",
  },
];

export default async function PricingPage() {
  const plans = await getPlans();
  return (
    <>
      <MarketingNav />
      <main>
        {/* Hero */}
        <section className="bg-white px-6 pt-16 md:pt-24 pb-10 text-center">
          <div className="max-w-2xl mx-auto flex flex-col items-center gap-5">
            <span
              className="text-xs font-semibold tracking-widest uppercase"
              style={{ color: C.accent }}
            >
              Pricing
            </span>
            <h1 className="text-4xl md:text-5xl font-bold text-[#0F1117] leading-tight">
              One plan with everything. Start free.
            </h1>
            <p className="text-base text-gray-600 max-w-xl leading-relaxed">
              Try Squalto free on your own WhatsApp number. When you&apos;re ready, Pro gives you every feature with no limits.
            </p>
          </div>
        </section>

        {/* Plans */}
        <section className="px-6 pb-20" style={{ backgroundColor: "#fff" }}>
          <div className="max-w-7xl mx-auto">
            <PricingPlans plans={plans} />
          </div>
        </section>

        {/* FAQ */}
        <section className="px-6 py-20" style={{ backgroundColor: "#F9FAFB" }}>
          <div className="max-w-3xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-[#0F1117] text-center mb-12">
              Pricing FAQ
            </h2>
            <div className="flex flex-col gap-4">
              {FAQS.map((faq) => (
                <details
                  key={faq.q}
                  className="group bg-white rounded-xl border border-gray-100 shadow-sm p-5"
                >
                  <summary className="flex items-center justify-between cursor-pointer list-none text-sm font-semibold text-[#0F1117]">
                    {faq.q}
                    <ChevronRight
                      size={16}
                      className="text-gray-400 transition-transform group-open:rotate-90"
                    />
                  </summary>
                  <p className="text-sm text-gray-600 leading-relaxed mt-3">{faq.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="px-6 py-24 text-center" style={{ backgroundColor: C.darkBg }}>
          <div className="max-w-2xl mx-auto flex flex-col items-center gap-6">
            <h2 className="text-3xl md:text-4xl font-bold text-white leading-snug">
              Ready to Get Started?
            </h2>
            <p className="text-gray-400 text-sm leading-relaxed">
              No contracts. No credit card required. Start sending with the official WhatsApp
              Business API today.
            </p>
            <a
              href="/auth/signup"
              className="inline-flex items-center gap-2 text-sm font-semibold text-white px-8 py-3.5 rounded-full mt-2"
              style={{ backgroundColor: C.accent }}
            >
              Get Started Free
              <ChevronRight size={14} />
            </a>
          </div>
        </section>
      </main>
      <MarketingFooter />
    </>
  );
}
