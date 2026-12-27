import Image from "next/image";
import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { MarketingNav } from "@/components/marketing/MarketingNav";
import { MarketingFooter } from "@/components/marketing/MarketingFooter";
import { Reveal } from "@/components/marketing/Reveal";
import { ProductFilm } from "@/components/marketing/ProductFilm";
import { HowItWorksStory } from "@/components/marketing/HowItWorksStory";
import { WhatsAppPlatform } from "@/components/marketing/WhatsAppPlatform";
import { WhatsAppExplainer } from "@/components/marketing/WhatsAppExplainer";
import { AppLogo } from "@/components/integrations/AppLogo";
import { CATALOG, findApp } from "@/lib/integrations/catalog";
import { cn } from "@/lib/utils";

// ─── Shared styles ────────────────────────────────────────────────────────────
const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600";
const button =
  "inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition-colors";
const primaryButton = cn(button, focusRing, "bg-primary-600 text-white shadow-primary-glow hover:bg-primary-700");
const secondaryButton = cn(
  button,
  focusRing,
  "border border-slate-300 bg-white text-slate-900 hover:border-slate-400 hover:bg-slate-50",
);

function SectionHeading({
  eyebrow,
  title,
  subtitle,
  dark = false,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  dark?: boolean;
}) {
  return (
    <Reveal className="mx-auto max-w-2xl text-center">
      <p className={cn("text-xs font-semibold uppercase tracking-[0.18em]", dark ? "text-primary-300" : "text-primary-600")}>
        {eyebrow}
      </p>
      <h2
        className={cn(
          "mt-3 text-3xl font-semibold tracking-tight md:text-[44px] md:leading-[1.1]",
          dark ? "text-white" : "text-slate-950",
        )}
      >
        {title}
      </h2>
      {subtitle && (
        <p className={cn("mt-4 text-base leading-relaxed", dark ? "text-slate-400" : "text-slate-600")}>{subtitle}</p>
      )}
    </Reveal>
  );
}

// ─── Hero: the product film ───────────────────────────────────────────────────
const stats = [
  { value: "500K+", label: "Messages a day" },
  { value: "10K+", label: "Businesses" },
  { value: "98%", label: "Delivery rate" },
];

function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-white">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[860px] bg-[radial-gradient(60%_55%_at_50%_0%,var(--primary-100),transparent_75%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[720px] bg-[linear-gradient(to_right,rgb(79_70_229/0.07)_1px,transparent_1px),linear-gradient(to_bottom,rgb(79_70_229/0.07)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(55%_60%_at_50%_0%,black,transparent)]"
      />

      <div className="mx-auto max-w-4xl px-6 pt-14 text-center md:pt-20">
        <span className="inline-flex items-center gap-2 rounded-full border border-primary-100 bg-white/80 px-3 py-1 text-xs font-semibold text-primary-700 shadow-e1 backdrop-blur">
          <ShieldCheck className="h-3.5 w-3.5" />
          Official WhatsApp Business API Partner
        </span>

        <h1 className="mt-6 text-[40px] font-semibold leading-[1.05] tracking-[-0.035em] text-slate-950 sm:text-6xl lg:text-[68px]">
          Smarter conversations.
          <span className="block bg-gradient-to-r from-primary-600 via-violet-600 to-cyan-600 bg-clip-text pb-1 text-transparent">
            Stronger connections.
          </span>
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 md:text-lg">
          Automate conversations, recover carts, and convert leads with AI-powered WhatsApp &amp; RCS messaging, all from
          one dashboard.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <a href="/auth/signup" className={primaryButton}>
            Get started free
            <ArrowRight className="h-4 w-4" />
          </a>
          <a href="#about" className={secondaryButton}>
            See how it works
            <ArrowDown className="h-4 w-4" />
          </a>
        </div>
        <p className="mt-4 text-xs text-slate-500">No credit card required.</p>
      </div>

      <div className="mx-auto mt-12 max-w-6xl px-4 sm:px-6 md:mt-16">
        <ProductFilm />
      </div>

      <dl className="mx-auto grid max-w-3xl grid-cols-3 divide-x divide-slate-200 px-4 py-14 md:py-20">
        {stats.map((s) => (
          <div key={s.label} className="flex flex-col-reverse items-center gap-1 px-2 text-center">
            <dt className="text-xs text-slate-500 sm:text-sm">{s.label}</dt>
            <dd className="text-2xl font-semibold tracking-tight text-slate-950 sm:text-4xl">{s.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

// ─── How it works: scroll-driven product story ────────────────────────────────
function HowItWorks() {
  return (
    <section id="about" className="scroll-mt-16 border-t border-slate-200/70 bg-slate-50 px-6 pt-20 md:pt-28 pb-20 lg:pb-28">
      <SectionHeading
        eyebrow="How it works"
        title="From contact list to conversation"
        subtitle="Import, send, reply and automate, all from one dashboard."
      />
      <div className="mt-12 md:mt-16">
        <HowItWorksStory />
      </div>
    </section>
  );
}

// ─── Platform: what Squalto does on WhatsApp ──────────────────────────────────
function Platform() {
  return (
    <section id="features" className="relative isolate overflow-hidden bg-[#0B0D14] px-6 py-20 md:py-28">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[520px] bg-[radial-gradient(50%_60%_at_50%_0%,rgb(37_211_102/0.16),transparent_70%)]"
      />
      <SectionHeading
        dark
        eyebrow="Platform"
        title="Everything you need to run WhatsApp for your business"
        subtitle="From connecting your number to your thousandth reply, built on Meta's official WhatsApp Business API."
      />
      <WhatsAppPlatform />
    </section>
  );
}

// ─── WhatsApp 101: how business messaging works ───────────────────────────────
function WhatsApp101() {
  return (
    <section id="whatsapp-101" className="scroll-mt-16 overflow-x-clip bg-white px-6 py-20 md:py-28">
      <SectionHeading
        eyebrow="WhatsApp 101"
        title="How WhatsApp business messaging works"
        subtitle="The rules Meta sets, in plain words, so you know what you can send, when, and what it costs."
      />
      <WhatsAppExplainer />
    </section>
  );
}

// ─── Integrations ─────────────────────────────────────────────────────────────
function Integrations() {
  const claude = findApp("claude");
  return (
    <section className="border-t border-slate-200/70 bg-slate-50 px-6 py-20 md:py-28">
      <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
        <Reveal>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-600">Integrations</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 md:text-[44px] md:leading-[1.1]">
            Works with the tools you already use
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-600">
            Connect Squalto to your AI assistant today, with e-commerce, payments and CRM connectors on the way.
          </p>
          {claude && (
            <div className="mt-8 flex items-start gap-4 rounded-2xl border border-primary-100 bg-white p-4 shadow-e2">
              <AppLogo app={claude} />
              <div>
                <p className="text-sm font-semibold text-slate-950">
                  New: run WhatsApp from Claude
                </p>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">{claude.description}</p>
              </div>
            </div>
          )}
          <a href="/auth/signup" className={cn(primaryButton, "mt-8")}>
            Browse integrations
            <ArrowRight className="h-4 w-4" />
          </a>
        </Reveal>

        <Reveal>
          <ul className="grid gap-3 sm:grid-cols-2">
            {CATALOG.map((app) => {
              const available = app.status === "available";
              return (
                <li
                  key={app.slug}
                  className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 pr-4 shadow-e1"
                >
                  <AppLogo app={app} />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-slate-900">{app.name}</span>
                    <span className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
                      <span className={cn("h-1.5 w-1.5 rounded-full", available ? "bg-emerald-500" : "bg-slate-300")} />
                      {available ? "Available" : "Coming soon"}
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}

// ─── Final CTA ────────────────────────────────────────────────────────────────
function FinalCta() {
  return (
    <section className="bg-slate-50 px-4 pb-20 sm:px-6 md:pb-28">
      <div className="relative isolate mx-auto max-w-6xl overflow-hidden rounded-[32px] bg-[#0F1117] px-6 py-16 text-center sm:px-12 md:py-24">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(55%_75%_at_50%_0%,rgb(99_102_241/0.5),transparent_70%)]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_right,rgb(255_255_255/0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgb(255_255_255/0.05)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(60%_70%_at_50%_0%,black,transparent)]"
        />
        <Reveal className="mx-auto flex max-w-2xl flex-col items-center">
          <Image src="/logo-mark.svg" alt="" width={52} height={52} className="rounded-2xl shadow-primary-glow" />
          <h2 className="mt-8 text-3xl font-semibold tracking-tight text-white md:text-5xl md:leading-[1.1]">
            From sign-up to first message in minutes
          </h2>
          <p className="mt-5 text-base leading-relaxed text-slate-300">
            No contracts. No credit card required. Start sending with the official WhatsApp Business API today.
          </p>
          <div className="mt-10 flex flex-col items-center gap-3 sm:flex-row">
            <a
              href="/auth/signup"
              className={cn(button, focusRing, "bg-white text-slate-950 hover:bg-slate-100 focus-visible:outline-white")}
            >
              Get started free
              <ArrowRight className="h-4 w-4" />
            </a>
            <Link
              href="/pricing"
              className={cn(button, focusRing, "border border-white/20 text-white hover:bg-white/10 focus-visible:outline-white")}
            >
              View pricing
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function Home() {
  return (
    <>
      <MarketingNav />
      <main>
        <Hero />
        <HowItWorks />
        <Platform />
        <WhatsApp101 />
        <Integrations />
        <FinalCta />
      </main>
      <MarketingFooter />
    </>
  );
}
