"use client";

import { ReactNode, useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Bot, CheckCheck, Megaphone, MessagesSquare, Users } from "lucide-react";

interface Slide {
  image: string;
  alt: string;
  title: string;
  description: string;
  card: ReactNode;
}

const SLIDES: Slide[] = [
  {
    image: "/auth/login-model-hd.jpg",
    alt: "Woman reading a campaign message on her phone",
    title: "Broadcast campaigns at scale",
    description:
      "Send personalised WhatsApp campaigns to thousands of customers and track every delivery and read.",
    card: (
      <div className="w-[220px] p-4">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary-100 text-primary-600">
            <Megaphone className="h-4 w-4" />
          </span>
          <p className="text-xs font-semibold text-foreground">Festive sale campaign</p>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <div className="rounded-lg bg-muted/60 px-2.5 py-2">
            <p className="text-[10px] text-muted-foreground">Delivered</p>
            <p className="text-sm font-bold text-foreground">12,480</p>
          </div>
          <div className="rounded-lg bg-muted/60 px-2.5 py-2">
            <p className="text-[10px] text-muted-foreground">Read</p>
            <p className="text-sm font-bold text-emerald-600">92%</p>
          </div>
        </div>
      </div>
    ),
  },
  {
    image: "/auth/signup-model-hd.jpg",
    alt: "Woman replying to a customer on her phone",
    title: "One shared inbox for your team",
    description:
      "Every customer conversation in one place. Assign chats, reply faster, and never miss a lead.",
    card: (
      <div className="w-[230px] space-y-2 p-4">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary-100 text-primary-600">
            <MessagesSquare className="h-4 w-4" />
          </span>
          <p className="text-xs font-semibold text-foreground">Team inbox</p>
          <span className="ml-auto flex items-center gap-1 text-[10px] text-muted-foreground">
            <Users className="h-3 w-3" /> 4 online
          </span>
        </div>
        <p className="w-fit max-w-[85%] rounded-lg rounded-tl-none bg-muted px-2.5 py-1.5 text-[11px] text-foreground">
          Is the blue kurta in stock?
        </p>
        <p className="ml-auto flex w-fit max-w-[85%] items-end gap-1 rounded-lg rounded-tr-none bg-emerald-100 px-2.5 py-1.5 text-[11px] text-foreground">
          Yes! Sending the link now
          <CheckCheck className="h-3 w-3 shrink-0 text-sky-500" />
        </p>
      </div>
    ),
  },
  {
    image: "/auth/onboarding-3-hd.jpg",
    alt: "Woman chatting with an automated assistant on her phone",
    title: "Chatbots that work 24/7",
    description:
      "Answer FAQs, capture leads and confirm orders automatically, with AI-powered replies.",
    card: (
      <div className="w-[220px] p-4">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary-100 text-primary-600">
            <Bot className="h-4 w-4" />
          </span>
          <p className="text-xs font-semibold text-foreground">Auto-reply</p>
          <span className="ml-auto rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-medium text-emerald-700">
            Live
          </span>
        </div>
        <div className="mt-3 space-y-1.5 text-[11px]">
          <p className="flex items-center justify-between text-muted-foreground">
            Chats handled today <span className="font-semibold text-foreground">1,204</span>
          </p>
          <p className="flex items-center justify-between text-muted-foreground">
            Avg. reply time <span className="font-semibold text-foreground">3 sec</span>
          </p>
        </div>
      </div>
    ),
  },
];

const INTERVAL_MS = 5000;

export function FeatureCarousel() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % SLIDES.length), INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [paused]);

  const slide = SLIDES[index];

  return (
    <div
      className="relative flex h-full w-full flex-col items-center justify-center"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Preload every slide so switching never flashes */}
      <div className="hidden" aria-hidden>
        {SLIDES.map((s) => (
          <Image key={s.image} src={s.image} alt="" width={1} height={1} unoptimized />
        ))}
      </div>

      <div className="relative w-full max-w-[380px] aspect-[4/5]">
        <div className="absolute left-1/2 top-[6%] -translate-x-1/2 aspect-square w-[125%] rounded-full border-2 border-dashed border-primary-200" />
        <div className="absolute left-1/2 top-[14%] -translate-x-1/2 aspect-square w-[105%] rounded-full bg-primary-100" />

        <AnimatePresence mode="wait">
          <motion.div
            key={slide.image}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.45 }}
            className="absolute inset-0"
          >
            <div className="absolute inset-0 overflow-hidden rounded-t-full rounded-b-3xl ring-8 ring-white shadow-xl shadow-primary-900/10">
              <Image
                src={slide.image}
                alt={slide.alt}
                fill
                priority={index === 0}
                unoptimized
                className="object-cover object-top"
              />
            </div>
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.25 }}
              className="absolute -left-14 bottom-[12%] z-20 rounded-xl bg-white shadow-lg shadow-primary-900/10 ring-1 ring-black/5"
            >
              {slide.card}
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Caption */}
      <div className="mt-12 min-h-[96px] max-w-sm text-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={slide.title}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.3 }}
          >
            <h2 className="text-xl font-bold tracking-tight text-primary-950">{slide.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{slide.description}</p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Dots */}
      <div className="mt-4 flex items-center gap-2" role="tablist" aria-label="Features">
        {SLIDES.map((s, i) => (
          <button
            key={s.title}
            type="button"
            role="tab"
            aria-selected={i === index}
            aria-label={s.title}
            onClick={() => setIndex(i)}
            className={`h-2 rounded-full transition-all ${
              i === index ? "w-6 bg-primary-600" : "w-2 bg-primary-200 hover:bg-primary-300"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
