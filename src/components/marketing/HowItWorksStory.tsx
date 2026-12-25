"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import {
  AnimatePresence,
  MotionConfig,
  animate,
  motion,
  useInView,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  CheckCheck,
  Clock,
  FileSpreadsheet,
  Inbox,
  Lock,
  Send,
  ShoppingCart,
  Sparkles,
  Upload,
  Users,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

// ─── Content ──────────────────────────────────────────────────────────────────
interface Step {
  key: "contacts" | "campaign" | "inbox" | "automations";
  icon: LucideIcon;
  image: string;
  alt: string;
  url: string;
  title: string;
  desc: string;
  points: string[];
}

const STEPS: Step[] = [
  {
    key: "contacts",
    icon: Users,
    image: "/landing/step-contacts.webp",
    alt: "Contact segments in Squalto: all subscribers, active customers, VIP members and inactive users",
    url: "squalto.com/app/contacts",
    title: "Bring in your contacts",
    desc: "Import a CSV, then group people into segments so the right people get the right message.",
    points: ["CSV import in seconds", "Smart segments"],
  },
  {
    key: "campaign",
    icon: Send,
    image: "/landing/step-campaign.webp",
    alt: "Writing a WhatsApp campaign with a live phone preview",
    url: "squalto.com/app/campaigns/new",
    title: "Send a campaign in minutes",
    desc: "Name it, pick an approved template and fill in your message. The live preview shows exactly what customers will see.",
    points: ["Approved templates", "Live phone preview"],
  },
  {
    key: "inbox",
    icon: Inbox,
    image: "/landing/step-inbox.webp",
    alt: "The Squalto inbox with a customer conversation open",
    url: "squalto.com/app/inbox",
    title: "Reply from one inbox",
    desc: "Every WhatsApp chat lands in one place, so your team can answer as soon as a customer writes back.",
    points: ["Shared team inbox", "Real-time replies"],
  },
  {
    key: "automations",
    icon: Workflow,
    image: "/landing/step-automations.webp",
    alt: "Automations in Squalto, with the cart recovery flow highlighted",
    url: "squalto.com/app/automations",
    title: "Put follow-ups on autopilot",
    desc: "Welcome new customers, recover abandoned carts and bring back quiet customers automatically.",
    points: ["Cart recovery", "Win-back flows"],
  },
];

const EASE = [0.22, 1, 0.36, 1] as const;

// ─── Small pieces ─────────────────────────────────────────────────────────────
function CountUp({ to, active, duration = 1.4 }: { to: number; active: boolean; duration?: number }) {
  const value = useMotionValue(0);
  const text = useTransform(value, (v) => Math.round(v).toLocaleString("en-IN"));
  useEffect(() => {
    if (!active) {
      value.set(0);
      return;
    }
    const controls = animate(value, to, { duration, ease: EASE });
    return () => controls.stop();
  }, [active, to, duration, value]);
  return <motion.span>{text}</motion.span>;
}

function FloatCard({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -8, scale: 0.98, transition: { duration: 0.2 } }}
      transition={{ duration: 0.55, delay, ease: EASE }}
      className={cn(
        "absolute rounded-2xl border border-slate-200/80 bg-white/95 p-3.5 shadow-[0_20px_50px_-20px_rgb(15_23_42/0.35)] backdrop-blur",
        className,
      )}
    >
      {children}
    </motion.div>
  );
}

// ─── Per-step overlays ────────────────────────────────────────────────────────
function ContactsOverlay() {
  const segments = [
    { label: "VIP", n: "312", c: "bg-amber-400" },
    { label: "Active", n: "1,904", c: "bg-emerald-500" },
    { label: "Inactive", n: "202", c: "bg-slate-400" },
  ];
  return (
    <>
      <FloatCard className="-left-4 top-[14%] w-56 sm:-left-8">
        <div className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-50 text-emerald-600">
            <FileSpreadsheet className="h-4 w-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-slate-900">customers.csv</p>
            <p className="text-[11px] text-slate-500">
              <CountUp to={2418} active /> contacts
            </p>
          </div>
          <Upload className="h-3.5 w-3.5 text-slate-400" />
        </div>
        <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-slate-100">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-primary-500 to-violet-500"
            initial={{ width: "0%" }}
            animate={{ width: "100%" }}
            transition={{ duration: 1.4, ease: EASE }}
          />
        </div>
      </FloatCard>
      <FloatCard className="-right-3 bottom-[12%] sm:-right-6" delay={0.9}>
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Segments</p>
        <div className="flex flex-col gap-1.5">
          {segments.map((s, i) => (
            <motion.span
              key={s.label}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 1.1 + i * 0.15, duration: 0.4, ease: EASE }}
              className="flex items-center gap-2 rounded-full bg-slate-50 px-2.5 py-1 text-xs text-slate-700 ring-1 ring-slate-200"
            >
              <span className={cn("h-1.5 w-1.5 rounded-full", s.c)} />
              <span className="font-medium">{s.label}</span>
              <span className="ml-auto pl-3 tabular-nums text-slate-500">{s.n}</span>
            </motion.span>
          ))}
        </div>
      </FloatCard>
    </>
  );
}

function CampaignOverlay() {
  return (
    <>
      <FloatCard className="-right-3 top-[10%] w-60 !bg-[#0B141A] !p-3 sm:-right-8">
        <p className="mb-2 text-[11px] font-medium text-slate-400">Preview · WhatsApp</p>
        <motion.div
          initial={{ opacity: 0, scale: 0.9, originX: 1 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, duration: 0.4, ease: EASE }}
          className="ml-auto w-fit max-w-[95%] rounded-lg rounded-tr-none bg-[#005C4B] px-3 py-2 text-xs leading-snug text-[#E9EDEF]"
        >
          Hi Meera 👋 Our winter sale is live: 30% off everything until Sunday.
          <span className="mt-1 flex items-center justify-end gap-1 text-[10px] text-[#8696A0]">
            10:42
            <motion.span initial={{ color: "#8696A0" }} animate={{ color: "#53BDEB" }} transition={{ delay: 1.6 }}>
              <CheckCheck className="h-3 w-3" />
            </motion.span>
          </span>
        </motion.div>
      </FloatCard>
      <FloatCard className="-left-4 bottom-[10%] w-64 sm:-left-8" delay={0.7}>
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold text-slate-900">Winter sale</p>
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2.1 }}
            className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700"
          >
            Sent
          </motion.span>
        </div>
        <div className="mt-2.5 grid grid-cols-3 gap-2 text-center">
          {[
            { label: "Sent", to: 12400 },
            { label: "Delivered", to: 12152 },
            { label: "Read", to: 9870 },
          ].map((m) => (
            <div key={m.label} className="rounded-lg bg-slate-50 py-1.5">
              <p className="text-sm font-semibold tabular-nums text-slate-900">
                <CountUp to={m.to} active duration={1.8} />
              </p>
              <p className="text-[10px] text-slate-500">{m.label}</p>
            </div>
          ))}
        </div>
      </FloatCard>
    </>
  );
}

function InboxOverlay() {
  const incoming = [
    { name: "Meera", text: "Is the blue one still in stock?", ch: "bg-channel-whatsapp" },
    { name: "Arjun", text: "Can I change my delivery slot?", ch: "bg-channel-whatsapp" },
  ];
  return (
    <>
      <div className="absolute -right-3 top-[8%] flex w-64 flex-col gap-2 sm:-right-8">
        {incoming.map((m, i) => (
          <motion.div
            key={m.name}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.2 } }}
            transition={{ delay: 0.2 + i * 0.6, duration: 0.5, ease: EASE }}
            className="flex items-center gap-2.5 rounded-2xl border border-slate-200/80 bg-white/95 p-2.5 shadow-[0_20px_50px_-20px_rgb(15_23_42/0.35)] backdrop-blur"
          >
            <span className="relative grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary-100 text-xs font-semibold text-primary-700">
              {m.name[0]}
              <span className={cn("absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full ring-2 ring-white", m.ch)} />
            </span>
            <span className="min-w-0">
              <span className="block text-xs font-semibold text-slate-900">{m.name}</span>
              <span className="block truncate text-[11px] text-slate-500">{m.text}</span>
            </span>
          </motion.div>
        ))}
      </div>
      <FloatCard className="-left-4 bottom-[12%] w-56 sm:-left-8" delay={1.5}>
        <p className="text-[11px] font-medium text-slate-500">Priya is replying to Meera</p>
        <div className="mt-2 flex items-center gap-1">
          {[0, 1, 2].map((d) => (
            <motion.span
              key={d}
              className="h-1.5 w-1.5 rounded-full bg-primary-500"
              animate={{ y: [0, -4, 0], opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 0.9, repeat: Infinity, delay: d * 0.15 }}
            />
          ))}
          <span className="ml-auto flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
            <Clock className="h-3 w-3" />
            42s avg reply
          </span>
        </div>
      </FloatCard>
    </>
  );
}

function AutomationsOverlay() {
  const nodes: { icon: LucideIcon; label: string; tone: string }[] = [
    { icon: ShoppingCart, label: "Cart abandoned", tone: "bg-amber-50 text-amber-600" },
    { icon: Clock, label: "Wait 1 hour", tone: "bg-slate-100 text-slate-600" },
    { icon: Send, label: "Send 10% nudge", tone: "bg-primary-50 text-primary-600" },
    { icon: Sparkles, label: "Order recovered", tone: "bg-emerald-50 text-emerald-600" },
  ];
  return (
    <FloatCard className="-right-3 top-1/2 w-56 -translate-y-1/2 sm:-right-8">
      <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Cart recovery</p>
      <ol className="relative flex flex-col gap-3">
        <span aria-hidden className="absolute bottom-4 left-[15px] top-4 w-px bg-slate-200" />
        <motion.span
          aria-hidden
          className="absolute left-[15px] top-4 w-px origin-top bg-primary-500"
          style={{ height: "calc(100% - 2rem)" }}
          initial={{ scaleY: 0 }}
          animate={{ scaleY: 1 }}
          transition={{ delay: 0.4, duration: 1.8, ease: "easeInOut" }}
        />
        {nodes.map((n, i) => (
          <motion.li
            key={n.label}
            initial={{ opacity: 0.35 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 + i * 0.55, duration: 0.3 }}
            className="relative flex items-center gap-2.5"
          >
            <motion.span
              initial={{ scale: 0.8 }}
              animate={{ scale: [0.8, 1.15, 1] }}
              transition={{ delay: 0.3 + i * 0.55, duration: 0.45 }}
              className={cn("relative grid h-8 w-8 place-items-center rounded-lg ring-4 ring-white", n.tone)}
            >
              <n.icon className="h-4 w-4" />
            </motion.span>
            <span className="text-xs font-medium text-slate-800">{n.label}</span>
          </motion.li>
        ))}
      </ol>
      <motion.p
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 2.4, duration: 0.4 }}
        className="mt-3 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-700"
      >
        +35% carts recovered
      </motion.p>
    </FloatCard>
  );
}

const OVERLAYS: Record<Step["key"], () => ReactNode> = {
  contacts: ContactsOverlay,
  campaign: CampaignOverlay,
  inbox: InboxOverlay,
  automations: AutomationsOverlay,
};

// ─── The product window ───────────────────────────────────────────────────────
function ProductWindow({ step, showOverlay = true }: { step: Step; showOverlay?: boolean }) {
  const Overlay = OVERLAYS[step.key];
  return (
    <div className="relative">
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-6 -z-10 rounded-[40px] bg-gradient-to-br from-primary-300/50 via-violet-300/30 to-cyan-200/30 blur-3xl"
      />
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_40px_100px_-30px_rgb(79_70_229/0.45)] ring-1 ring-slate-900/5">
        <div aria-hidden className="relative flex h-9 items-center border-b border-slate-200/80 bg-slate-50/90 px-3.5">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#28C840]" />
          </div>
          <div className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 rounded-md bg-white px-3 py-0.5 text-[11px] text-slate-500 ring-1 ring-slate-200">
            <Lock className="h-3 w-3" />
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={step.url}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2 }}
              >
                {step.url}
              </motion.span>
            </AnimatePresence>
          </div>
        </div>
        <div className="relative aspect-video overflow-hidden bg-slate-100">
          <AnimatePresence initial={false}>
            <motion.div
              key={step.image}
              className="absolute inset-0"
              initial={{ opacity: 0, scale: 1.06, filter: "blur(6px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, scale: 0.98, filter: "blur(4px)" }}
              transition={{ duration: 0.7, ease: EASE }}
            >
              <Image
                src={step.image}
                alt={step.alt}
                fill
                sizes="(min-width: 1024px) 640px, 100vw"
                className="object-cover object-top"
              />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-0 hidden sm:block">
        <AnimatePresence mode="wait">{showOverlay && <Overlay key={step.key} />}</AnimatePresence>
      </div>
    </div>
  );
}

// ─── Desktop: sticky scroll story ─────────────────────────────────────────────
function StepText({
  step,
  index,
  active,
  onActive,
  minHeight,
}: {
  step: Step;
  index: number;
  active: boolean;
  onActive: (i: number) => void;
  /** Overrides the default block height (used by the last step). */
  minHeight?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-35% 0px -55% 0px" });
  useEffect(() => {
    if (inView) onActive(index);
  }, [inView, index, onActive]);

  return (
    <div
      ref={ref}
      id={`how-step-${index}`}
      className="flex min-h-[70vh] items-start pb-10 pt-6"
      style={minHeight ? { minHeight } : undefined}
    >
      <motion.div
        animate={{ opacity: active ? 1 : 0.28, x: active ? 0 : -6 }}
        transition={{ duration: 0.5, ease: EASE }}
        className="max-w-md"
      >
        <div className="flex items-center gap-3">
          <motion.span
            animate={{
              backgroundColor: active ? "var(--primary-600)" : "#ffffff",
              color: active ? "#ffffff" : "var(--primary-600)",
            }}
            transition={{ duration: 0.4 }}
            className="grid h-11 w-11 place-items-center rounded-xl shadow-e2 ring-1 ring-primary-100"
          >
            <step.icon className="h-5 w-5" />
          </motion.span>
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-600">
            Step {String(index + 1).padStart(2, "0")}
          </span>
        </div>
        <h3 className="mt-5 text-3xl font-semibold tracking-tight text-slate-950 xl:text-4xl">{step.title}</h3>
        <p className="mt-3 text-base leading-relaxed text-slate-600 xl:text-lg">{step.desc}</p>
        <ul className="mt-5 flex flex-wrap gap-2">
          {step.points.map((p) => (
            <li
              key={p}
              className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700"
            >
              {p}
            </li>
          ))}
        </ul>
      </motion.div>
    </div>
  );
}

function DesktopStory() {
  const [active, setActive] = useState(0);
  const railRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: railRef, offset: ["start 40%", "end end"] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });

  // Measure the sticky window so it can lock at the vertical centre of the
  // viewport (below the 64px nav, minus the 24px pt-6) without leaving a gap above step 1.
  const stickyRef = useRef<HTMLDivElement>(null);
  const [stickyHeight, setStickyHeight] = useState(0);
  useEffect(() => {
    const el = stickyRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setStickyHeight(entry.contentRect.height));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const stickyTop = `max(5rem, calc(50vh + 8px - ${stickyHeight / 2}px))`;

  // The last block is exactly as tall as the sticky window (plus its pt-6), so
  // the window un-sticks the moment it lines up with step 4, and both scroll
  // away together instead of the window hanging in the middle.
  const lastBlockHeight = stickyHeight ? stickyHeight + 24 : undefined;
  const railBottom = lastBlockHeight ? `${lastBlockHeight - 46}px` : "calc(70vh - 46px)";

  const goTo = (i: number) => {
    const el = document.getElementById(`how-step-${i}`);
    if (!el) return;
    const y = el.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.36;
    window.scrollTo({ top: y, behavior: "smooth" });
  };

  return (
    <div className="mx-auto hidden max-w-6xl gap-12 lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] xl:gap-20">
      {/* Left: scrolling steps with a progress rail */}
      <div ref={railRef} className="relative pl-10">
        <span aria-hidden className="absolute left-[11px] top-[46px] w-px bg-slate-200" style={{ bottom: railBottom }} />
        <motion.span
          aria-hidden
          style={{ scaleY: progress, bottom: railBottom }}
          className="absolute left-[11px] top-[46px] w-px origin-top bg-gradient-to-b from-primary-500 via-violet-500 to-cyan-500"
        />
        {STEPS.map((s, i) => (
          <div key={s.key} className="relative">
            <button
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Go to step ${i + 1}: ${s.title}`}
              className="absolute -left-10 top-[46px] grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600"
            >
              <motion.span
                animate={{
                  scale: active === i ? 1 : 0.6,
                  backgroundColor: active >= i ? "var(--primary-600)" : "#CBD5E1",
                }}
                className="block h-3 w-3 rounded-full ring-4 ring-slate-50"
              />
            </button>
            <StepText
              step={s}
              index={i}
              active={active === i}
              onActive={setActive}
              minHeight={i === STEPS.length - 1 ? lastBlockHeight : undefined}
            />
          </div>
        ))}
      </div>

      {/* Right: sticky product window */}
      <div className="relative">
        <div className="sticky pt-6" style={{ top: stickyTop }}>
          <div ref={stickyRef} className="w-full">
            <ProductWindow step={STEPS[active]} />
            <div className="mt-8 flex items-center justify-center gap-2">
              {STEPS.map((s, i) => (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`Show ${s.title}`}
                  className="h-1.5 overflow-hidden rounded-full bg-slate-200 transition-all duration-500"
                  style={{ width: active === i ? 40 : 12 }}
                >
                  <span
                    className={cn(
                      "block h-full rounded-full bg-primary-600 transition-opacity duration-500",
                      active === i ? "opacity-100" : "opacity-0",
                    )}
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Mobile / tablet: stacked, each window animates as it enters ──────────────
function MobileStep({ step, index }: { step: Step; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.5 });
  return (
    <motion.article
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.6, ease: EASE }}
      className="relative pl-12"
    >
      <span className="absolute left-0 top-0 grid h-9 w-9 place-items-center rounded-xl bg-primary-600 text-white shadow-e2">
        <step.icon className="h-4 w-4" />
      </span>
      <span className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-600">
        Step {String(index + 1).padStart(2, "0")}
      </span>
      <h3 className="mt-1.5 text-2xl font-semibold tracking-tight text-slate-950">{step.title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">{step.desc}</p>
      <div ref={ref} className="mt-6 sm:mx-6">
        <ProductWindow step={step} showOverlay={inView} />
      </div>
    </motion.article>
  );
}

function MobileStory() {
  return (
    <div className="relative mx-auto flex max-w-2xl flex-col gap-16 lg:hidden">
      <span aria-hidden className="absolute bottom-0 left-[17px] top-9 w-px bg-gradient-to-b from-primary-300 via-violet-200 to-transparent" />
      {STEPS.map((s, i) => (
        <MobileStep key={s.key} step={s} index={i} />
      ))}
    </div>
  );
}

export function HowItWorksStory() {
  return (
    <MotionConfig reducedMotion="user">
      <DesktopStory />
      <MobileStory />
    </MotionConfig>
  );
}
