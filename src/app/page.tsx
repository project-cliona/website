import Image from "next/image";
import {
  ArrowRight,
  BarChart2,
  Bot,
  CheckCircle2,
  ChevronRight,
  Code2,
  Inbox,
  Link2,
  MessageSquare,
  Play,
  ShieldCheck,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { MarketingNav } from "@/components/marketing/MarketingNav";
import { MarketingFooter } from "@/components/marketing/MarketingFooter";
import { Reveal } from "@/components/marketing/Reveal";
import { FilmPlayer } from "@/components/marketing/film/FilmPlayer";
import { WatchFilmButton } from "@/components/marketing/film/WatchFilmButton";
import { AppLogo } from "@/components/integrations/AppLogo";
import { CATALOG, findApp } from "@/lib/integrations/catalog";
import { FILM, chapterStart, formatTime } from "@/lib/film";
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
          <WatchFilmButton sound className={secondaryButton}>
            <span className="grid h-5 w-5 place-items-center rounded-full bg-primary-600 text-white">
              <Play className="h-2.5 w-2.5 translate-x-px fill-current" />
            </span>
            Watch the film
            <span className="font-normal tabular-nums text-slate-500">{formatTime(FILM.duration)}</span>
          </WatchFilmButton>
        </div>
        <p className="mt-4 text-xs text-slate-500">No credit card required.</p>
      </div>

      <div className="mx-auto mt-12 max-w-6xl px-4 sm:px-6 md:mt-16">
        <FilmPlayer />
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

// ─── How it works: stills from the film ───────────────────────────────────────
const steps = [
  {
    chapter: "contacts",
    image: "/landing/step-contacts.webp",
    alt: "Contact segments in Squalto: all subscribers, active customers, VIP members and inactive users",
    title: "Bring in your contacts",
    desc: "Import a CSV, then group people into segments so the right people get the right message.",
  },
  {
    chapter: "campaigns",
    image: "/landing/step-campaign.webp",
    alt: "Writing a WhatsApp campaign with a live phone preview",
    title: "Send a campaign in minutes",
    desc: "Name it, pick an approved template and fill in your message. The live preview shows exactly what customers will see.",
  },
  {
    chapter: "inbox",
    image: "/landing/step-inbox.webp",
    alt: "The Squalto inbox with a customer conversation open",
    title: "Reply from one inbox",
    desc: "Every WhatsApp chat lands in one place, so your team can answer as soon as a customer writes back.",
  },
  {
    chapter: "automations",
    image: "/landing/step-automations.webp",
    alt: "Automations in Squalto, with the cart recovery flow highlighted",
    title: "Put follow-ups on autopilot",
    desc: "Welcome new customers, recover abandoned carts and bring back quiet customers automatically.",
  },
];

function HowItWorks() {
  return (
    <section id="about" className="scroll-mt-16 border-t border-slate-200/70 bg-slate-50 px-6 py-20 md:py-28">
      <SectionHeading
        eyebrow="How it works"
        title="From contact list to conversation"
        subtitle="The flow from the film, step by step: import, send, reply and automate."
      />
      <div className="mx-auto mt-12 grid max-w-6xl gap-5 md:mt-16 md:grid-cols-2">
        {steps.map((s, i) => {
          const start = chapterStart(s.chapter);
          return (
            <Reveal
              key={s.chapter}
              as="article"
              delay={(i % 2) * 0.08}
              className="group flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-e1 transition-shadow duration-300 hover:shadow-e3"
            >
              <div className="relative aspect-video overflow-hidden border-b border-slate-100 bg-slate-100">
                <Image
                  src={s.image}
                  alt={s.alt}
                  fill
                  sizes="(min-width: 1152px) 566px, (min-width: 768px) 50vw, 100vw"
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex flex-1 flex-col p-6 md:p-8">
                <span className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-600">Step {i + 1}</span>
                <h3 className="mt-2 text-xl font-semibold tracking-tight text-slate-950 md:text-2xl">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 md:text-base">{s.desc}</p>
                <WatchFilmButton
                  time={start}
                  className={cn(
                    "mt-6 inline-flex w-fit items-center gap-2 rounded-full text-sm font-semibold text-primary-600 hover:text-primary-800",
                    focusRing,
                  )}
                >
                  <span className="grid h-6 w-6 place-items-center rounded-full bg-primary-50 ring-1 ring-primary-100">
                    <Play className="h-3 w-3 translate-x-px fill-current" />
                  </span>
                  Watch this step
                  <span className="font-normal tabular-nums text-slate-400">{formatTime(start)}</span>
                </WatchFilmButton>
              </div>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

// ─── Platform ─────────────────────────────────────────────────────────────────
interface PlatformFeature {
  icon: LucideIcon;
  title: string;
  desc: string;
  href?: string;
  /** Grid span classes. */
  span?: string;
  visual?: "chat" | "channels";
}

const platform: PlatformFeature[] = [
  {
    icon: MessageSquare,
    title: "WhatsApp Business API",
    desc: "Send verified, high-deliverability messages via official Meta-approved channels with green badge support.",
    span: "lg:col-span-2",
    visual: "chat",
  },
  {
    icon: Zap,
    title: "RCS Rich Messaging",
    desc: "Deliver interactive rich cards, image carousels, and quick-reply buttons over RCS.",
  },
  {
    icon: Bot,
    title: "AI Chatbot Builder",
    desc: "Build no-code automation flows that handle FAQs, bookings, and support around the clock.",
  },
  {
    icon: Inbox,
    title: "Multi-Channel Inbox",
    desc: "Manage WhatsApp, RCS, and SMS conversations from a single unified agent workspace.",
    span: "lg:col-span-2",
    visual: "channels",
  },
  {
    icon: BarChart2,
    title: "Smart Analytics",
    desc: "Track delivery, read rates, conversion funnels, and agent performance with real-time dashboards.",
  },
  {
    icon: Link2,
    title: "CRM Integration",
    desc: "Sync contacts and conversation history with your existing CRM, ERP, or e-commerce platform.",
  },
  {
    icon: Code2,
    title: "Node.js SDK",
    desc: "Ship faster with our typed, zero-dependency Node.js SDK: auth, retries, auto-pagination, and webhooks built in.",
    href: "/docs/sdk",
    span: "md:col-span-2 lg:col-span-1",
  },
];

function ChatVisual() {
  const bubbles = [
    { out: false, text: "Hi! I left something in my cart." },
    { out: true, text: "Here's your cart, with 20% off if you check out now." },
    { out: false, text: "That's perfect, buying now!" },
  ];
  return (
    <div aria-hidden className="w-full shrink-0 space-y-2 rounded-xl border border-white/10 bg-[#0B141A] p-3 lg:w-[290px]">
      {bubbles.map((b) => (
        <p
          key={b.text}
          className={cn(
            "w-fit max-w-[85%] rounded-lg px-3 py-2 text-xs leading-snug text-[#E9EDEF]",
            b.out ? "ml-auto rounded-tr-none bg-[#005C4B]" : "rounded-tl-none bg-[#202C33]",
          )}
        >
          {b.text}
        </p>
      ))}
    </div>
  );
}

function ChannelsVisual() {
  const chats = [
    { name: "Meera", text: "Is the blue one still in stock?", channel: "WhatsApp", dot: "bg-channel-whatsapp" },
    { name: "Arjun", text: "Can I change my delivery slot?", channel: "RCS", dot: "bg-channel-rcs" },
    { name: "Neha", text: "Thank you, got it!", channel: "SMS", dot: "bg-slate-400" },
  ];
  return (
    <ul aria-hidden className="w-full shrink-0 divide-y divide-white/10 rounded-xl border border-white/10 bg-white/[0.03] lg:w-[290px]">
      {chats.map((c) => (
        <li key={c.name} className="flex items-center gap-3 px-3 py-2.5">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/10 text-xs font-semibold text-white">
            {c.name[0]}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-medium text-white">{c.name}</span>
            <span className="block truncate text-xs text-slate-400">{c.text}</span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white/5 px-2 py-0.5 text-[11px] text-slate-300">
            <span className={cn("h-1.5 w-1.5 rounded-full", c.dot)} />
            {c.channel}
          </span>
        </li>
      ))}
    </ul>
  );
}

function PlatformCard({ feature: f }: { feature: PlatformFeature }) {
  const body = (
    <div
      className={cn(
        "flex h-full flex-col gap-6 rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition-colors duration-300 hover:border-primary-400/40 hover:bg-white/[0.05] md:p-7",
        f.visual && "lg:flex-row lg:items-center",
      )}
    >
      <div className="flex flex-1 flex-col gap-4">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary-500/15 text-primary-300 ring-1 ring-primary-400/20">
          <f.icon className="h-5 w-5" />
        </span>
        <div>
          <h3 className="text-base font-semibold text-white">{f.title}</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{f.desc}</p>
          {f.href && (
            <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary-300">
              Read the docs
              <ChevronRight className="h-3.5 w-3.5" />
            </span>
          )}
        </div>
      </div>
      {f.visual === "chat" && <ChatVisual />}
      {f.visual === "channels" && <ChannelsVisual />}
    </div>
  );

  return (
    <Reveal className={f.span}>
      {f.href ? (
        <a href={f.href} className={cn("block h-full rounded-2xl", focusRing)}>
          {body}
        </a>
      ) : (
        body
      )}
    </Reveal>
  );
}

function Platform() {
  return (
    <section id="features" className="relative isolate overflow-hidden bg-[#0B0D14] px-6 py-20 md:py-28">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[520px] bg-[radial-gradient(50%_60%_at_50%_0%,rgb(79_70_229/0.28),transparent_70%)]"
      />
      <SectionHeading
        dark
        eyebrow="Platform"
        title="Efficient and integrated messaging platform"
        subtitle="Everything you need to engage customers at scale, from first touch to loyalty."
      />
      <div className="mx-auto mt-12 grid max-w-6xl gap-4 md:mt-16 md:grid-cols-2 lg:grid-cols-3">
        {platform.map((f) => (
          <PlatformCard key={f.title} feature={f} />
        ))}
      </div>
    </section>
  );
}

// ─── Results ──────────────────────────────────────────────────────────────────
const benefits = [
  "Boost delivery rates with verified sender IDs",
  "Automate 80% of customer queries with AI",
  "Recover abandoned carts via WhatsApp nudges",
  "Scale campaigns to millions without extra headcount",
];

const metrics = [
  { value: "98%", label: "Delivery rate" },
  { value: "80%", label: "Queries automated" },
  { value: "35%", label: "Cart recovery" },
  { value: "2s", label: "Average response time" },
];

function Results() {
  return (
    <section className="overflow-x-clip bg-white px-6 py-20 md:py-28">
      <div className="mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-2 lg:gap-16">
        <Reveal className="relative">
          <div className="overflow-hidden rounded-2xl border border-slate-200 shadow-e4">
            <Image
              src="/landing/results-analytics.webp"
              alt="Squalto analytics: delivery funnel from accepted to read, and messages over time"
              width={1440}
              height={810}
              sizes="(min-width: 1152px) 544px, (min-width: 1024px) 45vw, 100vw"
              className="h-auto w-full"
            />
          </div>
          <div className="absolute -left-2 -top-6 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-e3 sm:-left-6">
            <p className="text-2xl font-semibold tracking-tight text-primary-600">3×</p>
            <p className="text-xs text-slate-500">higher conversion vs email</p>
          </div>
          <div className="absolute -bottom-6 -right-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-e3 sm:-right-6">
            <p className="text-2xl font-semibold tracking-tight text-slate-950">98%</p>
            <p className="text-xs text-slate-500">message open rate</p>
          </div>
        </Reveal>

        <Reveal>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-600">Results</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 md:text-[44px] md:leading-[1.1]">
            Key benefits for your business
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-600">
            Track every message from sent to read, and spot where people drop off.
          </p>
          <ul className="mt-8 flex flex-col gap-4">
            {benefits.map((b) => (
              <li key={b} className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary-600" />
                <span className="text-sm leading-relaxed text-slate-700 md:text-base">{b}</span>
              </li>
            ))}
          </ul>
          <a href="/auth/signup" className={cn(primaryButton, "mt-10")}>
            Start for free
            <ArrowRight className="h-4 w-4" />
          </a>
        </Reveal>
      </div>

      <dl className="mx-auto mt-20 grid max-w-6xl grid-cols-2 gap-4 lg:grid-cols-4">
        {metrics.map((m) => (
          <div key={m.label} className="flex flex-col-reverse gap-1 rounded-2xl border border-slate-200 bg-slate-50/60 p-5 md:p-6">
            <dt className="text-sm text-slate-500">{m.label}</dt>
            <dd className="text-3xl font-semibold tracking-tight text-slate-950 md:text-4xl">{m.value}</dd>
          </div>
        ))}
      </dl>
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
            <WatchFilmButton
              sound
              className={cn(button, focusRing, "border border-white/20 text-white hover:bg-white/10 focus-visible:outline-white")}
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              Watch the film
            </WatchFilmButton>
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
        <Results />
        <Integrations />
        <FinalCta />
      </main>
      <MarketingFooter />
    </>
  );
}
