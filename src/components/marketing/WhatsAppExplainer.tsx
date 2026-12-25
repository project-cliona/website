"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, MotionConfig, motion, useInView } from "framer-motion";
import {
  ArrowRight,
  CheckCheck,
  Clock,
  KeyRound,
  Megaphone,
  MessageCircle,
  ShieldCheck,
  ThumbsUp,
  TrendingUp,
  Truck,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;

// ─── 1. Message types ─────────────────────────────────────────────────────────
interface Bubble {
  out: boolean;
  text: string;
}

interface MessageType {
  key: string;
  icon: LucideIcon;
  name: string;
  tagline: string;
  facts: { label: string; value: string }[];
  bubbles: Bubble[];
  buttons?: string[];
}

const TYPES: MessageType[] = [
  {
    key: "marketing",
    icon: Megaphone,
    name: "Marketing",
    tagline: "Offers, launches, cart reminders and win-back messages.",
    facts: [
      { label: "Who starts it", value: "You" },
      { label: "Meta approval", value: "Template needed" },
      { label: "Cost", value: "Charged per delivered message" },
    ],
    bubbles: [{ out: true, text: "🎉 Winter sale is live! 30% off everything until Sunday, Meera." }],
    buttons: ["Shop now", "Stop promotions"],
  },
  {
    key: "utility",
    icon: Truck,
    name: "Utility",
    tagline: "Order confirmations, shipping updates, bills and appointment reminders.",
    facts: [
      { label: "Who starts it", value: "You" },
      { label: "Meta approval", value: "Template needed" },
      { label: "Cost", value: "Charged, but free inside an open 24-hour window" },
    ],
    bubbles: [{ out: true, text: "Your order #4821 has shipped 📦 It arrives on Thursday." }],
    buttons: ["Track order"],
  },
  {
    key: "authentication",
    icon: KeyRound,
    name: "Authentication",
    tagline: "One-time passcodes for logins, sign-ups and payments.",
    facts: [
      { label: "Who starts it", value: "You" },
      { label: "Meta approval", value: "Template needed" },
      { label: "Cost", value: "Charged per delivered message" },
    ],
    bubbles: [{ out: true, text: "482913 is your verification code. For your security, do not share this code." }],
    buttons: ["Copy code"],
  },
  {
    key: "service",
    icon: MessageCircle,
    name: "Service",
    tagline: "Free-form replies when a customer writes to you first.",
    facts: [
      { label: "Who starts it", value: "Your customer" },
      { label: "Meta approval", value: "Not needed, type anything" },
      { label: "Cost", value: "Free" },
    ],
    bubbles: [
      { out: false, text: "Hi! Can I change my delivery slot?" },
      { out: true, text: "Of course! I've moved it to Saturday morning. Anything else?" },
    ],
  },
];

function PhonePreview({ type }: { type: MessageType }) {
  return (
    <div className="mx-auto w-full max-w-[320px] rounded-[2.25rem] border border-slate-200 bg-slate-900 p-2.5 shadow-[0_40px_80px_-30px_rgb(15_23_42/0.5)]">
      <div className="overflow-hidden rounded-[1.75rem] bg-[#0B141A]">
        <div className="flex items-center gap-2.5 bg-[#202C33] px-4 py-3">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-primary-600 text-xs font-semibold text-white">S</span>
          <span>
            <span className="flex items-center gap-1 text-sm font-medium text-white">
              Your Business
              <ShieldCheck className="h-3.5 w-3.5 text-channel-whatsapp" />
            </span>
            <span className="block text-[11px] text-[#8696A0]">Business account</span>
          </span>
        </div>
        <div className="flex min-h-[260px] flex-col justify-end gap-2 bg-[radial-gradient(circle_at_1px_1px,rgb(255_255_255/0.04)_1px,transparent_0)] bg-[size:14px_14px] p-3">
          <AnimatePresence mode="popLayout" initial={false}>
            {type.bubbles.map((b, i) => (
              <motion.div
                key={type.key + i}
                initial={{ opacity: 0, y: 14, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, transition: { duration: 0.15 } }}
                transition={{ delay: i * 0.45, duration: 0.4, ease: EASE }}
                className={cn("max-w-[85%]", b.out ? "self-end" : "self-start")}
              >
                <div
                  className={cn(
                    "rounded-lg px-3 py-2 text-[13px] leading-snug text-[#E9EDEF]",
                    b.out ? "rounded-tr-none bg-[#005C4B]" : "rounded-tl-none bg-[#202C33]",
                  )}
                >
                  {b.text}
                  <span className="mt-1 flex items-center justify-end gap-1 text-[10px] text-[#8696A0]">
                    10:42 {b.out && <CheckCheck className="h-3 w-3 text-[#53BDEB]" />}
                  </span>
                </div>
                {b.out && type.buttons && (
                  <div className="mt-1 flex flex-col gap-1">
                    {type.buttons.map((btn, j) => (
                      <motion.span
                        key={btn}
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.35 + j * 0.12 }}
                        className="rounded-lg bg-[#005C4B]/70 py-1.5 text-center text-[12px] font-medium text-[#53BDEB]"
                      >
                        {btn}
                      </motion.span>
                    ))}
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function MessageTypes() {
  const [activeKey, setActiveKey] = useState(TYPES[0].key);
  const active = TYPES.find((t) => t.key === activeKey) ?? TYPES[0];

  return (
    <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
      <div>
        <h3 className="text-2xl font-semibold tracking-tight text-slate-950 md:text-3xl">The four kinds of message</h3>
        <p className="mt-2 text-base leading-relaxed text-slate-600">
          Meta sorts every WhatsApp business message into one of four categories. The category decides whether you need
          an approved template and what you pay.
        </p>
        <div role="tablist" aria-label="WhatsApp message categories" className="mt-6 grid gap-2 sm:grid-cols-2">
          {TYPES.map((t) => {
            const selected = t.key === active.key;
            return (
              <button
                key={t.key}
                role="tab"
                type="button"
                id={`msg-tab-${t.key}`}
                aria-selected={selected}
                aria-controls="msg-panel"
                onClick={() => setActiveKey(t.key)}
                className={cn(
                  "relative flex items-start gap-3 rounded-2xl border p-4 text-left transition-colors",
                  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600",
                  selected ? "border-transparent" : "border-slate-200 bg-white hover:border-slate-300",
                )}
              >
                {selected && (
                  <motion.span
                    layoutId="msg-tab-bg"
                    className="absolute inset-0 rounded-2xl bg-primary-50 ring-2 ring-primary-500"
                    transition={{ type: "spring", stiffness: 400, damping: 34 }}
                  />
                )}
                <span
                  className={cn(
                    "relative grid h-9 w-9 shrink-0 place-items-center rounded-xl transition-colors",
                    selected ? "bg-primary-600 text-white" : "bg-slate-100 text-slate-600",
                  )}
                >
                  <t.icon className="h-4 w-4" />
                </span>
                <span className="relative">
                  <span className="block text-sm font-semibold text-slate-950">{t.name}</span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-slate-500">{t.tagline}</span>
                </span>
              </button>
            );
          })}
        </div>

        <div id="msg-panel" role="tabpanel" aria-labelledby={`msg-tab-${active.key}`} className="mt-6">
          <AnimatePresence mode="wait" initial={false}>
            <motion.dl
              key={active.key}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white"
            >
              {active.facts.map((f) => (
                <div key={f.label} className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
                  <dt className="text-slate-500">{f.label}</dt>
                  <dd className="text-right font-medium text-slate-900">{f.value}</dd>
                </div>
              ))}
            </motion.dl>
          </AnimatePresence>
          <p className="mt-3 text-xs text-slate-500">
            Meta&apos;s rates differ by country.{" "}
            <Link href="/pricing" className="font-semibold text-primary-600 hover:underline">
              See pricing
            </Link>
          </p>
        </div>
      </div>

      <PhonePreview type={active} />
    </div>
  );
}

// ─── 2. The 24-hour window ────────────────────────────────────────────────────
function ServiceWindow() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const marks = [
    { at: "0%", label: "Customer writes to you", sub: "The window opens", tone: "bg-channel-whatsapp" },
    { at: "50%", label: "Every reply you send", sub: "Free-form and free", tone: "bg-channel-whatsapp" },
    { at: "100%", label: "24 hours after their last message", sub: "Only templates now", tone: "bg-slate-400" },
  ];
  return (
    <div className="rounded-3xl border border-slate-200 bg-slate-50/70 p-6 md:p-10">
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-channel-whatsapp/10 text-[#128C4B]">
          <Clock className="h-5 w-5" />
        </span>
        <div>
          <h3 className="text-2xl font-semibold tracking-tight text-slate-950 md:text-3xl">The 24-hour window</h3>
          <p className="mt-2 max-w-2xl text-base leading-relaxed text-slate-600">
            When a customer messages you, you can reply with anything you like for 24 hours, at no cost. Each new
            message from them restarts the clock. Once it runs out, you can only reach them with an approved template.
          </p>
        </div>
      </div>

      <div ref={ref} className="relative mt-14 md:mx-6">
        <div className="h-2 rounded-full bg-slate-200" />
        <motion.div
          className="absolute left-0 top-0 h-2 origin-left rounded-full bg-gradient-to-r from-channel-whatsapp to-emerald-400"
          style={{ width: "100%" }}
          initial={{ scaleX: 0 }}
          animate={inView ? { scaleX: 1 } : {}}
          transition={{ duration: 2.4, ease: "easeInOut" }}
        />
        <motion.span
          aria-hidden
          className="absolute -top-8 rounded-full bg-slate-900 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-white"
          initial={{ left: "0%", x: "-50%", opacity: 0 }}
          animate={inView ? { left: "100%", opacity: [0, 1, 1, 1] } : {}}
          transition={{ duration: 2.4, ease: "easeInOut" }}
        >
          <Clock className="mr-1 inline h-3 w-3" />
          24h
        </motion.span>
        {marks.map((m, i) => (
          <motion.span
            key={m.label}
            aria-hidden
            className={cn("absolute -top-1 h-4 w-4 -translate-x-1/2 rounded-full ring-4 ring-slate-50", m.tone)}
            style={{ left: m.at }}
            initial={{ scale: 0 }}
            animate={inView ? { scale: 1 } : {}}
            transition={{ delay: 0.2 + i * 1.05, type: "spring", stiffness: 400, damping: 20 }}
          />
        ))}
        <ol className="mt-5 grid grid-cols-3 gap-3">
          {marks.map((m, i) => (
            <motion.li
              key={m.label}
              className={cn(
                "flex flex-col",
                i === 1 && "items-center text-center",
                i === 2 && "items-end text-right",
              )}
              initial={{ opacity: 0, y: 8 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.3 + i * 1.05, duration: 0.4 }}
            >
              <span className="text-xs font-semibold text-slate-900 sm:text-sm">{m.label}</span>
              <span className="mt-0.5 text-[11px] text-slate-500 sm:text-xs">{m.sub}</span>
            </motion.li>
          ))}
        </ol>
      </div>
    </div>
  );
}

// ─── 3. Staying in good standing ──────────────────────────────────────────────
const TIERS = ["250", "10K", "100K", "Unlimited"];

function GoodStanding() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const cards: { icon: LucideIcon; title: string; body: string; visual?: React.ReactNode }[] = [
    {
      icon: ThumbsUp,
      title: "Get opt-in first",
      body: "Only message people who agreed to hear from you on WhatsApp, and make it easy to opt out. Unwanted messages get blocked and reported.",
    },
    {
      icon: ShieldCheck,
      title: "Protect your quality rating",
      body: "Meta rates your number High, Medium or Low based on how customers react. Blocks and reports pull it down; useful, expected messages keep it up.",
      visual: (
        <div className="mt-5 flex gap-1.5" aria-hidden>
          {[
            { l: "Low", c: "bg-rose-100 text-rose-700" },
            { l: "Medium", c: "bg-amber-100 text-amber-700" },
            { l: "High", c: "bg-emerald-500 text-white" },
          ].map((q, i) => (
            <motion.span
              key={q.l}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={inView ? { opacity: 1, scale: 1 } : {}}
              transition={{ delay: 0.3 + i * 0.2 }}
              className={cn("rounded-full px-2.5 py-1 text-[11px] font-semibold", q.c)}
            >
              {q.l}
            </motion.span>
          ))}
        </div>
      ),
    },
    {
      icon: TrendingUp,
      title: "Grow your daily limit",
      body: "New numbers can start conversations with 250 customers a day. Verify your business and keep quality high, and Meta raises the limit step by step.",
      visual: (
        <div className="mt-5 flex h-20 items-end gap-2" aria-hidden>
          {TIERS.map((t, i) => (
            <div key={t} className="flex flex-1 flex-col items-center gap-1">
              <motion.span
                className="w-full origin-bottom rounded-md bg-gradient-to-t from-primary-600 to-violet-400"
                style={{ height: `${25 + i * 22}%` }}
                initial={{ scaleY: 0 }}
                animate={inView ? { scaleY: 1 } : {}}
                transition={{ delay: 0.3 + i * 0.18, duration: 0.5, ease: EASE }}
              />
              <span className="text-[10px] font-semibold text-slate-600">{t}</span>
            </div>
          ))}
        </div>
      ),
    },
  ];

  return (
    <div ref={ref}>
      <h3 className="text-2xl font-semibold tracking-tight text-slate-950 md:text-3xl">Keep your number in good standing</h3>
      <p className="mt-2 max-w-2xl text-base leading-relaxed text-slate-600">
        Meta watches how customers respond to your messages. Three habits keep your number healthy and your reach growing.
      </p>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {cards.map((c, i) => (
          <motion.article
            key={c.title}
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: i * 0.1, duration: 0.5, ease: EASE }}
            className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-e1"
          >
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary-50 text-primary-600">
              <c.icon className="h-5 w-5" />
            </span>
            <h4 className="mt-4 text-base font-semibold text-slate-950">{c.title}</h4>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{c.body}</p>
            {c.visual && <div className="mt-auto">{c.visual}</div>}
          </motion.article>
        ))}
      </div>
    </div>
  );
}

export function WhatsAppExplainer() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="mx-auto mt-12 flex max-w-6xl flex-col gap-20 md:mt-16 md:gap-24">
        <MessageTypes />
        <ServiceWindow />
        <GoodStanding />
        <div className="flex flex-col items-center gap-3 text-center">
          <p className="text-base text-slate-600">Squalto handles templates, approvals and delivery tracking for you.</p>
          <Link
            href="/auth/signup"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-primary-600 px-6 py-3 text-sm font-semibold text-white shadow-primary-glow transition-colors hover:bg-primary-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600"
          >
            Start for free
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </MotionConfig>
  );
}
