"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { ArrowRight, MessageCircleQuestion, Plus } from "lucide-react";
import { FEATURES_FAQ } from "@/lib/featuresFaq";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;

export function FeaturesFaq() {
  const [groupId, setGroupId] = useState(FEATURES_FAQ[0].id);
  const [open, setOpen] = useState<string | null>(FEATURES_FAQ[0].items[0].q);
  const group = FEATURES_FAQ.find((g) => g.id === groupId) ?? FEATURES_FAQ[0];

  const pickGroup = (id: string) => {
    setGroupId(id);
    setOpen(FEATURES_FAQ.find((g) => g.id === id)?.items[0].q ?? null);
  };

  return (
    <MotionConfig reducedMotion="user">
      <section id="faq" className="scroll-mt-16 bg-white px-6 py-20 md:py-28">
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16">
          {/* Left: heading + help card */}
          <div className="lg:sticky lg:top-28 lg:self-start">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-600">FAQ</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 md:text-[44px] md:leading-[1.1]">
              Questions, answered
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              Everything you need to know about getting your business on WhatsApp with Squalto.
            </p>
            <div className="mt-8 rounded-2xl border border-primary-100 bg-primary-50/60 p-5">
              <div className="flex items-start gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary-600 text-white">
                  <MessageCircleQuestion className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-slate-950">Still have a question?</p>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">Our team is happy to help you get set up.</p>
                  <Link
                    href="/#contact"
                    className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary-600 hover:text-primary-700"
                  >
                    Contact us
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Right: tabs + accordion */}
          <div>
            <div role="tablist" aria-label="FAQ topics" className="flex flex-wrap gap-2">
              {FEATURES_FAQ.map((g) => {
                const selected = g.id === group.id;
                return (
                  <button
                    key={g.id}
                    role="tab"
                    type="button"
                    id={`faq-tab-${g.id}`}
                    aria-selected={selected}
                    aria-controls="faq-panel"
                    onClick={() => pickGroup(g.id)}
                    className={cn(
                      "relative rounded-full px-4 py-2 text-sm font-semibold transition-colors",
                      "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600",
                      selected ? "text-white" : "text-slate-600 hover:text-slate-900",
                    )}
                  >
                    {selected && (
                      <motion.span
                        layoutId="faq-tab-bg"
                        className="absolute inset-0 rounded-full bg-primary-600"
                        transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      />
                    )}
                    {!selected && <span className="absolute inset-0 rounded-full border border-slate-200" />}
                    <span className="relative">{g.label}</span>
                  </button>
                );
              })}
            </div>

            <div id="faq-panel" role="tabpanel" aria-labelledby={`faq-tab-${group.id}`} className="mt-6">
              <AnimatePresence mode="wait" initial={false}>
                <motion.ul
                  key={group.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25, ease: EASE }}
                  className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white"
                >
                  {group.items.map((item, i) => {
                    const isOpen = open === item.q;
                    const id = `faq-${group.id}-${i}`;
                    return (
                      <li key={item.q}>
                        <h3>
                          <button
                            type="button"
                            aria-expanded={isOpen}
                            aria-controls={`${id}-answer`}
                            id={`${id}-question`}
                            onClick={() => setOpen(isOpen ? null : item.q)}
                            className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-600 md:px-6"
                          >
                            <span className={cn("text-base font-semibold transition-colors", isOpen ? "text-primary-700" : "text-slate-900")}>
                              {item.q}
                            </span>
                            <motion.span
                              animate={{ rotate: isOpen ? 45 : 0 }}
                              transition={{ duration: 0.25, ease: EASE }}
                              className={cn(
                                "grid h-8 w-8 shrink-0 place-items-center rounded-full transition-colors",
                                isOpen ? "bg-primary-600 text-white" : "bg-slate-100 text-slate-600",
                              )}
                            >
                              <Plus className="h-4 w-4" />
                            </motion.span>
                          </button>
                        </h3>
                        <AnimatePresence initial={false}>
                          {isOpen && (
                            <motion.div
                              id={`${id}-answer`}
                              role="region"
                              aria-labelledby={`${id}-question`}
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.3, ease: EASE }}
                              className="overflow-hidden"
                            >
                              <p className="px-5 pb-5 text-sm leading-relaxed text-slate-600 md:px-6 md:text-base">
                                {item.a}
                                {item.q === "How much does Squalto cost?" && (
                                  <>
                                    {" "}
                                    <Link href="/pricing" className="font-semibold text-primary-600 hover:underline">
                                      View pricing
                                    </Link>
                                  </>
                                )}
                              </p>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </li>
                    );
                  })}
                </motion.ul>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
