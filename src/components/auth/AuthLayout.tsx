"use client";

import { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { CheckCheck, CircleCheck, MessageCircle, TrendingUp } from "lucide-react";

interface AuthLayoutProps {
  title: string;
  panelTitle: string;
  panelSubtitle: string;
  panelTagline?: string;
  /** Photo shown in the left panel, e.g. "/auth/login-hero.jpg" */
  heroImage: string;
  heroAlt: string;
  children: ReactNode;
}

function FloatingCard({
  className,
  delay,
  children,
}: {
  className: string;
  delay: number;
  children: ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className={`absolute z-20 rounded-xl bg-white shadow-lg shadow-primary-900/10 ring-1 ring-black/5 ${className}`}
    >
      {children}
    </motion.div>
  );
}

export function AuthLayout({
  title,
  panelTitle,
  panelSubtitle,
  panelTagline,
  heroImage,
  heroAlt,
  children,
}: AuthLayoutProps) {
  return (
    <div className="min-h-screen grid md:grid-cols-2">
      {/* Left brand panel */}
      <aside className="relative hidden md:flex flex-col overflow-hidden bg-primary-50 px-10 py-12 lg:px-16">
        {/* Logo */}
        <Link href="/" className="relative z-10 inline-flex items-center gap-2.5">
          <Image src="/logo-mark.svg" alt="" width={28} height={28} />
          <span className="text-lg font-semibold tracking-tight text-foreground">Squalto</span>
        </Link>

        {/* Headline + subtitle */}
        <div className="relative z-10 mt-10 max-w-md">
          <h1 className="text-[36px] lg:text-[42px] font-bold leading-[1.1] tracking-tight text-primary-950">
            {panelTitle}
          </h1>
          <p className="text-muted-foreground text-base mt-4 max-w-sm leading-relaxed">
            {panelSubtitle}
          </p>
        </div>

        {/* Hero photo with floating stat cards */}
        <div className="relative flex flex-1 items-end justify-center pt-10">
          <div className="relative w-full max-w-[360px] aspect-[4/5]">
            {/* Dashed orbit ring */}
            <div className="absolute left-1/2 top-[6%] -translate-x-1/2 aspect-square w-[125%] rounded-full border-2 border-dashed border-primary-200" />
            {/* Soft colour disc behind the photo */}
            <div className="absolute left-1/2 top-[14%] -translate-x-1/2 aspect-square w-[105%] rounded-full bg-primary-100" />

            {/* Photo, arch-shaped */}
            <div className="absolute inset-0 overflow-hidden rounded-t-full rounded-b-3xl ring-8 ring-white shadow-xl shadow-primary-900/10">
              <Image
                src={heroImage}
                alt={heroAlt}
                fill
                priority
                unoptimized
                className="object-cover object-top"
              />
            </div>

            <FloatingCard className="-left-12 top-[18%] px-3 py-2.5 w-[170px]" delay={0.2}>
              <div className="flex items-start gap-2">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white">
                  <MessageCircle className="h-3.5 w-3.5" />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-foreground leading-tight">Festive offer: 20% off</p>
                  <p className="mt-1 flex items-center gap-1 text-[10px] text-muted-foreground">
                    Delivered <CheckCheck className="h-3 w-3 text-sky-500" />
                  </p>
                </div>
              </div>
            </FloatingCard>

            <FloatingCard className="-right-10 top-[42%] px-3 py-2" delay={0.35}>
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-primary-600" />
                <div>
                  <p className="text-sm font-bold text-foreground leading-none">3.2x</p>
                  <p className="text-[10px] text-muted-foreground">more replies</p>
                </div>
              </div>
            </FloatingCard>

            <FloatingCard className="-left-8 bottom-[14%] px-3.5 py-2.5" delay={0.5}>
              <div className="flex items-center gap-2">
                <CircleCheck className="h-5 w-5 text-emerald-500" />
                <span className="text-sm font-medium text-foreground">Order placed</span>
              </div>
            </FloatingCard>
          </div>
        </div>

        {/* Brand tagline at bottom */}
        {panelTagline && (
          <div className="relative z-10 mt-8 flex items-center gap-4">
            <span className="h-px flex-1 bg-primary-200" />
            <p className="text-sm text-muted-foreground">{panelTagline}</p>
            <span className="h-px flex-1 bg-primary-200" />
          </div>
        )}
      </aside>

      {/* Right form panel */}
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24 }}
        className="flex flex-col justify-center px-6 py-12 md:px-16"
      >
        <div className="w-full max-w-[420px] mx-auto">
          <h2 className="text-[28px] font-bold tracking-tight text-foreground">{title}</h2>
          {children}
        </div>
      </motion.div>
    </div>
  );
}
