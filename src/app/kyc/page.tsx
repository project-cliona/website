"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { BadgeCheck, MailCheck } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { Button } from "@/components/ui/Button";
import { FeatureCarousel } from "@/components/auth/FeatureCarousel";
import { authenticatedApiClient } from "@/lib/axios";
import { KycFormType, kycSchema } from "@/lib/schema/common.schema";
import { useUser } from "@/providers/userProvider";
import { notify } from "@/lib/toast";
import { JUST_ONBOARDED_KEY } from "@/lib/onboarding";
import { takeReturnTo } from "@/lib/returnTo";

const RESEND_COOLDOWN_SEC = 60;
// Matches the backend OTP lifetime: within it, a page refresh reuses the code
// already in the inbox instead of mailing (and invalidating) a new one.
const OTP_TTL_MS = 10 * 60 * 1000;
const sentAtKey = (userId: number) => `squalto:onboarding:otp-sent-at:${userId}`;

function FieldError({ message }: { message?: string }) {
  return message ? <p className="text-xs text-destructive">{message}</p> : null;
}

export default function OnboardingPage() {
  const router = useRouter();
  const { user, profile, userAuthLoading, refetchUser, refetchProfile, logout } = useUser();
  const needsVerification = user?.isEmailConfirmed === false;

  const [otp, setOtp] = useState("");
  const [otpError, setOtpError] = useState<string>();
  const [sending, setSending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const autoSent = useRef(false);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<KycFormType>({
    resolver: zodResolver(kycSchema),
    defaultValues: {
      fullName: "",
      mobile: "",
      address: "",
      city: "",
      state: "",
      companyName: "",
      companyUrl: "",
    },
  });

  // Prefill anything already saved (e.g. an older account that filled KYC
  // but never verified its email only has to enter the code).
  const prefilled = useRef(false);
  useEffect(() => {
    if (!profile || prefilled.current) return;
    prefilled.current = true;
    reset({
      fullName: profile.fullName ?? "",
      mobile: profile.mobile ?? "",
      address: profile.address ?? "",
      city: profile.city ?? "",
      state: profile.state ?? "",
      companyName: profile.companyName ?? "",
      companyUrl: profile.companyUrl ?? "",
    });
  }, [profile, reset]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = window.setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => window.clearTimeout(id);
  }, [cooldown]);

  const sendCode = useCallback(
    async (silent = false) => {
      if (!user) return;
      setSending(true);
      try {
        const res = await authenticatedApiClient().post("/auth/sendVerificationOTP");
        if (res.data?.result?.alreadyVerified) {
          await refetchUser();
          return;
        }
        try {
          sessionStorage.setItem(sentAtKey(user.userId), String(Date.now()));
        } catch {
          /* storage unavailable: only costs an extra email on refresh */
        }
        setCooldown(RESEND_COOLDOWN_SEC);
        if (!silent) notify.success(`Code sent to ${user.email}`);
      } catch (err) {
        notify.error(err, "Could not send the verification code");
      } finally {
        setSending(false);
      }
    },
    [user, refetchUser]
  );

  // Send the first code automatically, unless one went out recently.
  useEffect(() => {
    if (!user || !needsVerification || autoSent.current) return;
    autoSent.current = true;
    let sentAt = 0;
    try {
      sentAt = Number(sessionStorage.getItem(sentAtKey(user.userId)) ?? 0);
    } catch {
      sentAt = 0;
    }
    const age = Date.now() - sentAt;
    if (sentAt && age < OTP_TTL_MS) {
      setCooldown(Math.max(0, RESEND_COOLDOWN_SEC - Math.floor(age / 1000)));
      return;
    }
    void sendCode(true);
  }, [user, needsVerification, sendCode]);

  // Not signed in at all: nothing to onboard.
  useEffect(() => {
    if (!userAuthLoading && !user) router.replace("/auth/login");
  }, [userAuthLoading, user, router]);

  const onSubmit = async (data: KycFormType) => {
    // Brand-new account (vs. an older one only verifying its email): the
    // dashboard greets it with "Welcome" instead of "Welcome back".
    const isFirstSetup = profile?.profileStatus === "incomplete";
    if (needsVerification && !/^\d{6}$/.test(otp)) {
      setOtpError("Enter the 6-digit code from your email");
      return;
    }
    setOtpError(undefined);

    try {
      await authenticatedApiClient().post("/common/profile", {
        ...data,
        ...(needsVerification ? { otp } : {}),
      });
    } catch (err) {
      notify.error(err, "Could not save your details");
      return;
    }

    // UserProvider gates on both; refetch so it doesn't bounce back here.
    const [{ data: freshUser }, { data: freshProfile }] = await Promise.all([
      refetchUser(),
      refetchProfile(),
    ]);
    if (freshUser?.isEmailConfirmed === false || freshProfile?.profileStatus === "incomplete") {
      notify.error(
        null,
        "Your details were saved, but your account is still marked incomplete. Please contact support."
      );
      return;
    }

    try {
      sessionStorage.removeItem(sentAtKey(freshUser?.userId ?? 0));
      if (isFirstSetup) sessionStorage.setItem(JUST_ONBOARDED_KEY, "1");
    } catch {
      /* ignore */
    }
    notify.success("You're all set!");
    // Back to an app's "Connect" consent if that is where the user started.
    router.push(takeReturnTo() ?? "/app");
  };

  if (userAuthLoading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-6 w-6 animate-spin rounded-full border-b-2 border-foreground" />
      </div>
    );
  }

  return (
    <div className="grid min-h-screen md:grid-cols-2">
      {/* Right (md+): form */}
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24 }}
        className="flex flex-col px-6 py-10 md:order-2 md:px-12 lg:px-16"
      >
        <div className="flex items-center gap-2.5">
          <Image src="/logo-mark.svg" alt="" width={28} height={28} />
          <span className="text-lg font-semibold tracking-tight text-foreground">Squalto</span>
        </div>

        <div className="mx-auto w-full max-w-[480px] flex-1 py-10">
          <h1 className="text-[28px] font-bold tracking-tight text-foreground">
            Set up your account
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {needsVerification
              ? "Verify your email and tell us a little about you and your business."
              : "Tell us a little about you and your business."}
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-6" noValidate>
            {/* Email verification */}
            {needsVerification ? (
              <section className="rounded-xl border border-primary-200 bg-primary-50/60 p-4">
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-primary-600 ring-1 ring-primary-100">
                    <MailCheck className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-foreground">Verify your email</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      We sent a 6-digit code to{" "}
                      <span className="font-medium text-foreground break-all">{user.email}</span>
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex items-start gap-3">
                  <div className="flex-1 space-y-1.5">
                    <Label htmlFor="otp" className="sr-only">
                      Verification code
                    </Label>
                    <Input
                      id="otp"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={6}
                      placeholder="Enter 6-digit code"
                      value={otp}
                      invalid={!!otpError}
                      onChange={(e) => {
                        setOtp(e.target.value.replace(/\D/g, "").slice(0, 6));
                        setOtpError(undefined);
                      }}
                      className="bg-white tracking-[0.3em] placeholder:tracking-normal"
                    />
                    <FieldError message={otpError} />
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    className="bg-white"
                    disabled={sending || cooldown > 0}
                    onClick={() => void sendCode()}
                  >
                    {sending ? "Sending…" : cooldown > 0 ? `Resend in ${cooldown}s` : "Resend code"}
                  </Button>
                </div>
              </section>
            ) : (
              <div className="flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
                <BadgeCheck className="h-4 w-4" />
                <span className="truncate">{user.email} is verified</span>
              </div>
            )}

            {/* About you */}
            <section className="space-y-4">
              <h2 className="text-sm font-semibold text-foreground">About you</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Controller
                  name="fullName"
                  control={control}
                  render={({ field }) => (
                    <div className="space-y-1.5">
                      <Label htmlFor="fullName">Full name</Label>
                      <Input id="fullName" placeholder="Priya Sharma" invalid={!!errors.fullName} {...field} />
                      <FieldError message={errors.fullName?.message} />
                    </div>
                  )}
                />
                <Controller
                  name="mobile"
                  control={control}
                  render={({ field }) => (
                    <div className="space-y-1.5">
                      <Label htmlFor="mobile">Mobile number</Label>
                      <Input
                        id="mobile"
                        inputMode="tel"
                        placeholder="9876543210"
                        invalid={!!errors.mobile}
                        {...field}
                      />
                      <FieldError message={errors.mobile?.message} />
                    </div>
                  )}
                />
              </div>
              <Controller
                name="address"
                control={control}
                render={({ field }) => (
                  <div className="space-y-1.5">
                    <Label htmlFor="address">Address</Label>
                    <Input id="address" placeholder="Street, area" invalid={!!errors.address} {...field} />
                    <FieldError message={errors.address?.message} />
                  </div>
                )}
              />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Controller
                  name="city"
                  control={control}
                  render={({ field }) => (
                    <div className="space-y-1.5">
                      <Label htmlFor="city">City</Label>
                      <Input id="city" placeholder="Mumbai" invalid={!!errors.city} {...field} />
                      <FieldError message={errors.city?.message} />
                    </div>
                  )}
                />
                <Controller
                  name="state"
                  control={control}
                  render={({ field }) => (
                    <div className="space-y-1.5">
                      <Label htmlFor="state">State</Label>
                      <Input id="state" placeholder="Maharashtra" invalid={!!errors.state} {...field} />
                      <FieldError message={errors.state?.message} />
                    </div>
                  )}
                />
              </div>
            </section>

            {/* Business */}
            <section className="space-y-4">
              <h2 className="text-sm font-semibold text-foreground">
                Your business <span className="font-normal text-muted-foreground">(optional)</span>
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Controller
                  name="companyName"
                  control={control}
                  render={({ field }) => (
                    <div className="space-y-1.5">
                      <Label htmlFor="companyName">Company name</Label>
                      <Input id="companyName" placeholder="Acme Pvt. Ltd." {...field} />
                    </div>
                  )}
                />
                <Controller
                  name="companyUrl"
                  control={control}
                  render={({ field }) => (
                    <div className="space-y-1.5">
                      <Label htmlFor="companyUrl">Website</Label>
                      <Input
                        id="companyUrl"
                        placeholder="https://acme.com"
                        invalid={!!errors.companyUrl}
                        {...field}
                      />
                      <FieldError message={errors.companyUrl?.message} />
                    </div>
                  )}
                />
              </div>
            </section>

            <Button type="submit" size="lg" className="w-full" loading={isSubmitting} disabled={isSubmitting}>
              {isSubmitting ? "Saving…" : needsVerification ? "Verify & continue" : "Continue"}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Not you?{" "}
            <button
              type="button"
              onClick={() => void logout()}
              className="font-medium text-primary hover:underline"
            >
              Log out
            </button>
          </p>
        </div>
      </motion.div>

      {/* Left (md+): feature carousel */}
      <aside className="relative hidden overflow-hidden bg-primary-50 px-10 py-12 md:order-1 md:flex lg:px-16">
        <FeatureCarousel />
      </aside>
    </div>
  );
}
