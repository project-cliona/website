"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { AnimatePresence, MotionConfig, motion, useInView } from "framer-motion";
import {
  BadgeCheck,
  BarChart3,
  CheckCheck,
  CheckCircle2,
  ChevronRight,
  Code2,
  FileText,
  Gauge,
  Inbox,
  Megaphone,
  Sparkles,
  Users,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;

// ─── Visuals (each plays once when its card scrolls into view) ────────────────
function useOnce<T extends Element>() {
  const ref = useRef<T>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  return [ref, inView] as const;
}

function SetupVisual() {
  const [ref, inView] = useOnce<HTMLUListElement>();
  const rows = ["WhatsApp Business Account connected", "Phone number registered", "Webhooks live"];
  return (
    <ul ref={ref} aria-hidden className="w-full shrink-0 space-y-2 rounded-xl border border-white/10 bg-white/[0.03] p-3 lg:w-[290px]">
      {rows.map((r, i) => (
        <li key={r} className="flex items-center gap-2.5 rounded-lg bg-white/[0.04] px-3 py-2 text-xs text-slate-300">
          <motion.span
            initial={{ scale: 0, opacity: 0 }}
            animate={inView ? { scale: 1, opacity: 1 } : {}}
            transition={{ delay: 0.3 + i * 0.45, type: "spring", stiffness: 400, damping: 18 }}
          >
            <CheckCircle2 className="h-4 w-4 text-channel-whatsapp" />
          </motion.span>
          {r}
        </li>
      ))}
      <motion.li
        initial={{ opacity: 0, y: 6 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ delay: 1.8, duration: 0.4 }}
        className="flex items-center justify-between px-1 pt-1 text-[11px] text-slate-400"
      >
        <span>Ready to send</span>
        <span className="font-semibold text-white">under 5 min</span>
      </motion.li>
    </ul>
  );
}

function TemplateVisual() {
  const [ref, inView] = useOnce<HTMLDivElement>();
  const [approved, setApproved] = useState(false);
  useEffect(() => {
    if (!inView) return;
    const t = setTimeout(() => setApproved(true), 1400);
    return () => clearTimeout(t);
  }, [inView]);
  return (
    <div ref={ref} aria-hidden className="rounded-xl border border-white/10 bg-white/[0.03] p-3 text-xs">
      <div className="flex items-center justify-between">
        <span className="font-mono text-slate-300">order_shipped</span>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={approved ? "ok" : "pending"}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className={cn(
              "rounded-full px-2 py-0.5 text-[10px] font-semibold",
              approved ? "bg-emerald-400/15 text-emerald-300" : "bg-amber-400/15 text-amber-300",
            )}
          >
            {approved ? "Approved by Meta" : "In review"}
          </motion.span>
        </AnimatePresence>
      </div>
      <p className="mt-2 leading-relaxed text-slate-400">
        Hi {"{{1}}"}, your order <span className="text-slate-300">#{"{{2}}"}</span> has shipped and arrives{" "}
        {"{{3}}"}.
      </p>
    </div>
  );
}

function RichVisual() {
  const [ref, inView] = useOnce<HTMLDivElement>();
  return (
    <div ref={ref} aria-hidden className="rounded-xl border border-white/10 bg-[#0B141A] p-3">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.5, ease: EASE }}
        className="max-w-[92%] overflow-hidden rounded-lg rounded-tl-none bg-[#202C33]"
      >
        <div className="flex h-16 items-end bg-gradient-to-br from-primary-500 via-violet-500 to-cyan-400 p-2">
          <span className="rounded bg-black/30 px-1.5 py-0.5 text-[10px] font-medium text-white">Image</span>
        </div>
        <p className="px-2.5 py-2 text-xs leading-snug text-[#E9EDEF]">New arrivals are in. Take a look before they sell out.</p>
        <div className="grid grid-cols-2 border-t border-white/10 text-center text-[11px] font-medium text-[#53BDEB]">
          {["Shop now", "Not now"].map((b, i) => (
            <motion.span
              key={b}
              initial={{ opacity: 0 }}
              animate={inView ? { opacity: 1 } : {}}
              transition={{ delay: 0.6 + i * 0.2 }}
              className={cn("py-1.5", i === 0 && "border-r border-white/10")}
            >
              {b}
            </motion.span>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

function InboxVisual() {
  const [ref, inView] = useOnce<HTMLDivElement>();
  const bubbles = [
    { out: false, text: "Hi! Is the blue one still in stock?" },
    { out: true, text: "Yes! Want me to keep one aside for you?" },
    { out: false, text: "Please do, I'll pick it up today 🙌" },
  ];
  return (
    <div ref={ref} aria-hidden className="w-full shrink-0 rounded-xl border border-white/10 bg-[#0B141A] p-3 lg:w-[290px]">
      <div className="mb-2.5 flex items-center gap-2 border-b border-white/10 pb-2.5">
        <span className="grid h-7 w-7 place-items-center rounded-full bg-white/10 text-[11px] font-semibold text-white">M</span>
        <span className="text-xs font-medium text-white">Meera</span>
        <span className="ml-auto flex items-center gap-1 text-[10px] text-slate-400">
          <span className="h-1.5 w-1.5 rounded-full bg-channel-whatsapp" />
          Online
        </span>
      </div>
      <div className="space-y-2">
        {bubbles.map((b, i) => (
          <motion.p
            key={b.text}
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={inView ? { opacity: 1, y: 0, scale: 1 } : {}}
            transition={{ delay: 0.2 + i * 0.6, duration: 0.4, ease: EASE }}
            className={cn(
              "w-fit max-w-[85%] rounded-lg px-3 py-2 text-xs leading-snug text-[#E9EDEF]",
              b.out ? "ml-auto rounded-tr-none bg-[#005C4B]" : "rounded-tl-none bg-[#202C33]",
            )}
          >
            {b.text}
            {b.out && <CheckCheck className="ml-1 inline h-3 w-3 text-[#53BDEB]" />}
          </motion.p>
        ))}
      </div>
    </div>
  );
}

function HealthVisual() {
  const [ref, inView] = useOnce<HTMLDivElement>();
  return (
    <div ref={ref} aria-hidden className="rounded-xl border border-white/10 bg-white/[0.03] p-3 text-xs">
      <div className="flex items-center justify-between text-slate-400">
        <span>Quality rating</span>
        <span className="font-semibold text-emerald-300">High</span>
      </div>
      <div className="mt-2 grid grid-cols-3 gap-1">
        {["bg-rose-400", "bg-amber-400", "bg-emerald-400"].map((c, i) => (
          <motion.span
            key={c}
            className={cn("h-1.5 origin-left rounded-full", i === 2 ? c : "bg-white/10")}
            initial={{ scaleX: 0 }}
            animate={inView ? { scaleX: 1 } : {}}
            transition={{ delay: 0.2 + i * 0.25, duration: 0.4 }}
          />
        ))}
      </div>
    </div>
  );
}

// ─── Cards ────────────────────────────────────────────────────────────────────
interface PlatformFeature {
  icon: LucideIcon;
  title: string;
  desc: string;
  href: string;
  linkLabel?: string;
  span?: string;
  /** Visual shown beside (wide cards) or under (narrow cards) the text. */
  visual?: ReactNode;
  wide?: boolean;
}

const FEATURES: PlatformFeature[] = [
  {
    icon: BadgeCheck,
    title: "Official WhatsApp Business API",
    desc: "Connect your number through Meta's own Embedded Signup. We register it, wire up webhooks and get you sending, no developer needed.",
    href: "/features/whatsapp-onboarding",
    span: "lg:col-span-2",
    visual: <SetupVisual />,
    wide: true,
  },
  {
    icon: Sparkles,
    title: "AI template builder",
    desc: "Every business-started message needs a Meta-approved template. Draft one with AI and watch its approval status update live.",
    href: "/features/ai-template-management",
    visual: <TemplateVisual />,
  },
  {
    icon: FileText,
    title: "Rich, interactive messages",
    desc: "Send images, videos and documents with quick-reply and call-to-action buttons customers can tap.",
    href: "/features/bulk-campaigns",
    visual: <RichVisual />,
  },
  {
    icon: Inbox,
    title: "Shared team inbox",
    desc: "Every WhatsApp chat lands in one place. Your whole team can reply in real time and see when customers have read each message.",
    href: "/features/team-inbox",
    span: "lg:col-span-2",
    visual: <InboxVisual />,
    wide: true,
  },
  {
    icon: Megaphone,
    title: "Bulk campaigns",
    desc: "Send a template to thousands of customers at once, with automatic retries and live sent, delivered and read counts.",
    href: "/features/bulk-campaigns",
  },
  {
    icon: Users,
    title: "Contacts & segments",
    desc: "Import a CSV, tag people and group them into lists. Preview exactly who a campaign will reach before you send.",
    href: "/features/contacts-audience",
  },
  {
    icon: BarChart3,
    title: "Analytics",
    desc: "See delivery and read rates for every campaign and message, and spot where customers drop off.",
    href: "/features/analytics",
  },
  {
    icon: Gauge,
    title: "Number health",
    desc: "Meta rates every number on the messages it sends. Keep an eye on your quality rating so your number stays in good standing.",
    href: "/features/analytics",
    visual: <HealthVisual />,
  },
  {
    icon: Code2,
    title: "API, Node.js SDK and Claude",
    desc: "Send WhatsApp messages from your own app with our typed Node.js SDK, or run your account by chatting with Claude.",
    href: "/docs/sdk",
    linkLabel: "Read the docs",
    span: "lg:col-span-2",
  },
];

function PlatformCard({ f, index }: { f: PlatformFeature; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.55, delay: (index % 3) * 0.08, ease: EASE }}
      className={f.span}
    >
      <Link
        href={f.href}
        className={cn(
          "group flex h-full flex-col gap-6 rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition-colors duration-300 hover:border-channel-whatsapp/40 hover:bg-white/[0.05] md:p-7",
          "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400",
          f.wide && "lg:flex-row lg:items-center",
        )}
      >
        <div className="flex flex-1 flex-col gap-4">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-channel-whatsapp/10 text-channel-whatsapp ring-1 ring-channel-whatsapp/25">
            <f.icon className="h-5 w-5" />
          </span>
          <div>
            <h3 className="text-base font-semibold text-white">{f.title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{f.desc}</p>
            <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary-300 transition-colors group-hover:text-white">
              {f.linkLabel ?? "Learn more"}
              <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
          </div>
        </div>
        {f.visual && <div className={cn(!f.wide && "mt-auto")}>{f.visual}</div>}
      </Link>
    </motion.div>
  );
}

export function WhatsAppPlatform() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="mx-auto mt-12 grid max-w-6xl gap-4 md:mt-16 md:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((f, i) => (
          <PlatformCard key={f.title} f={f} index={i} />
        ))}
      </div>
      <p className="mx-auto mt-10 flex max-w-6xl items-center justify-center gap-1.5 text-center text-sm text-slate-400">
        Official Meta WhatsApp Business API, no unofficial workarounds.
        <Link href="/features" className="inline-flex items-center gap-1 font-semibold text-primary-300 hover:text-white">
          See all features
          <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      </p>
    </MotionConfig>
  );
}
