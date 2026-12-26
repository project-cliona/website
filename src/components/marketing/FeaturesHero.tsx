"use client";

import Image from "next/image";
import Link from "next/link";
import { MotionConfig, motion } from "framer-motion";
import { ArrowRight, BadgeCheck, CheckCheck, CheckCircle2, Package } from "lucide-react";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;

const HIGHLIGHTS = [
  "Official WhatsApp Business API, connected through Meta's Embedded Signup",
  "Go live in minutes, no developer needed",
  "Retries, live delivery tracking and read receipts built in",
];

/** Gentle idle bob so the floating cards feel alive once they've landed. */
function Float({
  children,
  className,
  delay,
  from = { x: 0, y: 16 },
  bob = 6,
}: {
  children: React.ReactNode;
  className?: string;
  delay: number;
  from?: { x: number; y: number };
  bob?: number;
}) {
  return (
    <motion.div
      aria-hidden
      className={cn("absolute", className)}
      initial={{ opacity: 0, scale: 0.92, ...from }}
      animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
      transition={{ delay, duration: 0.6, ease: EASE }}
    >
      <motion.div
        animate={{ y: [0, -bob, 0] }}
        transition={{ delay: delay + 0.6, duration: 4, repeat: Infinity, ease: "easeInOut" }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

function PhotoWithChats() {
  return (
    <div className="relative order-2 mx-auto w-full max-w-[480px] lg:order-1 lg:mx-0">
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-8 -z-10 rounded-[48px] bg-gradient-to-br from-channel-whatsapp/30 via-primary-300/30 to-cyan-200/30 blur-3xl"
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.7, ease: EASE }}
        className="relative aspect-[4/5] overflow-hidden rounded-[32px] border border-slate-200 bg-slate-100 shadow-[0_40px_100px_-30px_rgb(15_23_42/0.35)]"
      >
        <Image
          src="/auth/signup-model-hd.jpg"
          alt="A woman smiling as she reads a WhatsApp message on her phone"
          fill
          priority
          sizes="(min-width: 1024px) 480px, 90vw"
          className="object-cover object-[50%_35%]"
        />
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-slate-900/25 to-transparent" />
      </motion.div>

      {/* Notification: a shipping update arrives */}
      <Float className="-right-3 top-3 w-[220px] sm:-right-10 sm:top-8 sm:w-[250px]" delay={0.5} from={{ x: 0, y: -20 }}>
        <div className="rounded-2xl border border-white/60 bg-white/90 p-3 shadow-[0_20px_50px_-20px_rgb(15_23_42/0.45)] backdrop-blur-md">
          <div className="flex items-center gap-2">
            <span className="grid h-6 w-6 place-items-center rounded-md bg-channel-whatsapp text-white">
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current">
                <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4a.5.5 0 0 0 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.7a2.7 2.7 0 0 0 1.7-1.2 2.2 2.2 0 0 0 .2-1.2c-.1-.1-.3-.2-.5-.3Z" />
              </svg>
            </span>
            <span className="text-[11px] font-medium text-slate-500">WhatsApp · now</span>
          </div>
          <p className="mt-2 flex items-center gap-1 text-xs font-semibold text-slate-900">
            Urban Threads
            <BadgeCheck className="h-3.5 w-3.5 text-channel-whatsapp" />
          </p>
          <p className="mt-0.5 flex items-start gap-1.5 text-xs leading-snug text-slate-600">
            <Package className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
            Your order #4821 has shipped and arrives Thursday.
          </p>
        </div>
      </Float>

      {/* Chat: customer asks, business replies */}
      <Float className="-left-3 top-[58%] w-[210px] sm:-left-12 sm:top-[42%] sm:w-[230px]" delay={1.1} from={{ x: -24, y: 0 }} bob={5}>
        <div className="space-y-1.5 rounded-2xl bg-[#0B141A] p-2.5 shadow-[0_20px_50px_-20px_rgb(15_23_42/0.6)]">
          <p className="w-fit max-w-[90%] rounded-lg rounded-tl-none bg-[#202C33] px-2.5 py-1.5 text-[11px] leading-snug text-[#E9EDEF]">
            Can I change my delivery slot?
          </p>
          <motion.p
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.9, duration: 0.4, ease: EASE }}
            className="ml-auto w-fit max-w-[90%] rounded-lg rounded-tr-none bg-[#005C4B] px-2.5 py-1.5 text-[11px] leading-snug text-[#E9EDEF]"
          >
            Done! Moved to Saturday morning 🙌
            <CheckCheck className="ml-1 inline h-3 w-3 text-[#53BDEB]" />
          </motion.p>
        </div>
      </Float>

      {/* Read receipt + button tap */}
      <Float className="-right-2 bottom-4 sm:-right-8 sm:bottom-10" delay={1.6} bob={4}>
        <div className="flex items-center gap-2 rounded-full border border-white/60 bg-white/90 py-1.5 pl-1.5 pr-3.5 shadow-[0_20px_50px_-20px_rgb(15_23_42/0.45)] backdrop-blur-md">
          <span className="grid h-7 w-7 place-items-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCheck className="h-4 w-4" />
          </span>
          <span>
            <span className="block text-xs font-semibold text-slate-900">Read by 9,870</span>
            <span className="block text-[10px] text-slate-500">of 12,400 sent</span>
          </span>
        </div>
      </Float>
    </div>
  );
}

export function FeaturesHero() {
  return (
    <MotionConfig reducedMotion="user">
      <section className="relative isolate overflow-hidden bg-white px-6 py-16 md:py-24">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[640px] bg-[radial-gradient(55%_60%_at_30%_10%,var(--primary-100),transparent_75%)]"
        />
        <div className="mx-auto grid max-w-6xl items-center gap-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-20">
          <PhotoWithChats />

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.6, ease: EASE }}
            className="order-1 flex flex-col items-start lg:order-2"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-channel-whatsapp/30 bg-channel-whatsapp/10 px-3 py-1 text-xs font-semibold text-[#128C4B]">
              <BadgeCheck className="h-3.5 w-3.5" />
              Built for WhatsApp Business
            </span>
            <h1 className="mt-6 text-4xl font-semibold leading-[1.08] tracking-[-0.03em] text-slate-950 sm:text-5xl lg:text-[56px]">
              Meet your customers where they{" "}
              <span className="bg-gradient-to-r from-[#128C4B] to-channel-whatsapp bg-clip-text text-transparent">
                already chat
              </span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 md:text-lg">
              Your customers check WhatsApp all day. Squalto gives your team everything it needs to reach them there:
              connect your number, send updates and offers people actually read, and answer every chat from one inbox.
            </p>

            <ul className="mt-8 flex flex-col gap-3">
              {HIGHLIGHTS.map((h, i) => (
                <motion.li
                  key={h}
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 + i * 0.1, duration: 0.4, ease: EASE }}
                  className="flex items-start gap-3"
                >
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-channel-whatsapp" />
                  <span className="text-sm leading-relaxed text-slate-700 md:text-base">{h}</span>
                </motion.li>
              ))}
            </ul>

            <div className="mt-10 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <a
                href="/auth/signup"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-primary-600 px-6 py-3 text-sm font-semibold text-white shadow-primary-glow transition-colors hover:bg-primary-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600"
              >
                Start for free
                <ArrowRight className="h-4 w-4" />
              </a>
              <Link
                href="/pricing"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-900 transition-colors hover:border-slate-400 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600"
              >
                View pricing
              </Link>
            </div>
            <p className="mt-4 text-xs text-slate-500">No credit card required.</p>
          </motion.div>
        </div>
      </section>
    </MotionConfig>
  );
}
