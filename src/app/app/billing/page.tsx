"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, CalendarClock, Check, CircleSlash, Repeat, Wallet } from "lucide-react";
import { PageHeading } from "@/components/ui/PageHeading";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TopUpModal, type TopUpRequest } from "@/components/billing/TopUpModal";
import {
  INTERVAL_LABEL,
  PER_INTERVAL,
  describeLimits,
  exGst,
  intervalDiscount,
  formatDate,
  minTopUp,
  rupees,
} from "@/components/billing/format";
import {
  cancelPlan,
  createCheckout,
  fetchBillingOverview,
  fetchPlans,
  fetchWalletTransactions,
  resumePlan,
  verifyCheckout,
  type BillingInterval,
  type BillingOverview,
  type Plan,
  type PlanPrice,
} from "@/lib/api/billing";
import { CheckoutClosedError, openCheckout } from "@/lib/billing/openers";
import { billingKeys } from "@/lib/queryKeys";
import { notify } from "@/lib/toast";
import { useUser } from "@/providers/userProvider";
import { cn } from "@/lib/utils";

const INTERVALS: BillingInterval[] = ["month", "quarter", "year"];

/** Same window as the reminder emails: only nag in the last 7 days before renewal. */
const REMINDER_WINDOW_MS = 7 * 86_400_000;
const isRenewalDueSoon = (periodEnd: string | null) =>
  Boolean(periodEnd) && new Date(periodEnd!).getTime() - Date.now() <= REMINDER_WINDOW_MS;

const STATUS_BADGE: Record<string, { label: string; variant: "active" | "pending" | "inactive" | "rejected" }> = {
  active: { label: "Active", variant: "active" },
  past_due: { label: "Payment failed", variant: "rejected" },
  unpaid: { label: "Unpaid", variant: "rejected" },
  lapsed: { label: "Paused", variant: "rejected" },
  incomplete: { label: "Incomplete", variant: "pending" },
  canceled: { label: "Cancelled", variant: "inactive" },
  completed: { label: "Ended", variant: "inactive" },
};

export default function BillingPage() {
  const qc = useQueryClient();
  const { user, profile } = useUser();
  const [interval, setBillingInterval] = useState<BillingInterval>("month");
  const [topUp, setTopUp] = useState<TopUpRequest | null>(null);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [busy, setBusy] = useState(false);

  const plansQuery = useQuery({ queryKey: billingKeys.plans(), queryFn: fetchPlans });
  const overviewQuery = useQuery({ queryKey: billingKeys.overview(), queryFn: fetchBillingOverview });
  const txnsQuery = useQuery({ queryKey: billingKeys.walletTransactions(), queryFn: fetchWalletTransactions });

  const refresh = () => qc.invalidateQueries({ queryKey: billingKeys.all });

  // Interval discounts, worked out from the paid plan's real prices.
  const paidPrices = plansQuery.data?.plans.find((p) => !p.isFree)?.prices ?? [];
  const priceFor = (i: BillingInterval) => paidPrices.find((p) => p.interval === i)?.amountPaise;
  const discounts: Record<BillingInterval, number> = {
    month: 0,
    quarter: intervalDiscount(priceFor("month"), priceFor("quarter"), 3),
    year: intervalDiscount(priceFor("month"), priceFor("year"), 12),
  };

  const cancelMutation = useMutation({
    mutationFn: cancelPlan,
    onSuccess: () => {
      notify.success("Your plan won't renew");
      setConfirmCancel(false);
      refresh();
    },
    onError: (e) => notify.error(e, "Couldn't cancel the plan"),
  });
  const resumeMutation = useMutation({
    mutationFn: resumePlan,
    onSuccess: () => {
      notify.success("Your plan will keep renewing");
      refresh();
    },
    onError: (e) => notify.error(e, "Couldn't resume the plan"),
  });

  const overview = overviewQuery.data;
  const sub = overview?.subscription;
  const wallet = overview?.wallet;
  const balance = wallet?.balancePaise ?? 0;
  const onWalletPlan = sub?.mode === "wallet";
  const isRunning = Boolean(sub && !sub.plan.isFree && ["active", "past_due"].includes(sub.status));

  /** Runs a checkout end to end: create → gateway window → verify → refresh. */
  async function pay(body: { mode: "wallet" | "autopay"; priceId?: number; amountPaise?: number }, successMessage: string) {
    setBusy(true);
    try {
      const result = await createCheckout(body);
      if ("activated" in result) {
        notify.success(successMessage);
      } else {
        // Close our dialog first: while a Radix dialog is open it traps focus and
        // blocks pointer events outside itself, which includes the gateway's window.
        setTopUp(null);
        await new Promise((r) => setTimeout(r, 350)); // let the close animation unmount it
        document.body.style.pointerEvents = "";
        const response = await openCheckout(result.checkout, {
          name: profile?.fullName ?? undefined,
          email: user?.email ?? undefined,
          contact: profile?.mobile ?? undefined,
        });
        await verifyCheckout(result.checkout.provider, response);
        notify.success(successMessage);
      }
      setTopUp(null);
    } catch (e) {
      if (!(e instanceof CheckoutClosedError)) notify.error(e, "Payment didn't go through");
    } finally {
      setBusy(false);
      refresh();
    }
  }

  function openTopUp() {
    if (!wallet?.renewalPricePaise || !sub) return;
    setTopUp({
      title: "Top up wallet",
      description: `Your ${sub.plan.name} plan price is deducted from your wallet on each renewal.`,
      pricePaise: wallet.renewalPricePaise,
      balancePaise: balance,
      minPaise: wallet.minTopUpPaise ?? wallet.renewalPricePaise,
    });
  }

  function choosePlanWithWallet(plan: Plan, price: PlanPrice) {
    setTopUp({
      title: `${plan.name} · ${INTERVAL_LABEL[price.interval]}`,
      description: `${rupees(price.amountPaise)}${PER_INTERVAL[price.interval]}, paid from your wallet. Top up now and your plan starts today.`,
      pricePaise: price.amountPaise,
      balancePaise: balance,
      minPaise: minTopUp(price.amountPaise, balance),
      priceId: price.id,
    });
  }

  if (overviewQuery.isLoading || plansQuery.isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid gap-4 lg:grid-cols-3">
          <Skeleton className="h-48 rounded-lg lg:col-span-2" />
          <Skeleton className="h-48 rounded-lg" />
        </div>
        <Skeleton className="h-72 w-full rounded-lg" />
      </div>
    );
  }

  if (overviewQuery.isError || !overview || !sub) {
    return (
      <div className="space-y-6">
        <PageHeading title="Billing" />
        <Card className="p-6">
          <p className="text-sm text-muted-foreground">Billing couldn&apos;t be loaded. Please refresh the page.</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <PageHeading title="Billing" subtitle="Your plan, wallet and payments." />

      <StatusBanner overview={overview} busy={busy} onTopUp={openTopUp} />

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Current plan */}
        <Card className="p-5 lg:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-caption text-muted-foreground">Current plan</p>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <h2 className="text-h2 text-foreground">{sub.plan.name}</h2>
                {!sub.plan.isFree && STATUS_BADGE[sub.status] && (
                  <Badge variant={STATUS_BADGE[sub.status].variant} dot>
                    {STATUS_BADGE[sub.status].label}
                  </Badge>
                )}
              </div>
              {sub.price && (
                <p className="mt-1 text-sm text-muted-foreground">
                  {rupees(sub.price.amountPaise)}
                  {PER_INTERVAL[sub.price.interval]} · {sub.mode === "autopay" ? "Autopay" : "Paid from wallet"}
                </p>
              )}
              {sub.plan.isFree && (
                <p className="mt-1 text-sm text-muted-foreground">Choose a plan below to unlock more.</p>
              )}
            </div>
            {isRunning && !sub.cancelAtPeriodEnd && (
              <Button variant="outline" size="sm" onClick={() => setConfirmCancel(true)}>
                Cancel plan
              </Button>
            )}
            {isRunning && sub.cancelAtPeriodEnd && onWalletPlan && (
              <Button size="sm" onClick={() => resumeMutation.mutate()} loading={resumeMutation.isPending}>
                Keep my plan
              </Button>
            )}
          </div>

          <dl className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Stat
              icon={<CalendarClock className="h-4 w-4" />}
              label={sub.cancelAtPeriodEnd ? "Ends on" : "Renews on"}
              value={sub.currentPeriodEnd && sub.status === "active" ? formatDate(sub.currentPeriodEnd) : "—"}
            />
            <Stat
              icon={<Repeat className="h-4 w-4" />}
              label="Billing"
              value={sub.price ? INTERVAL_LABEL[sub.price.interval] : "Free"}
            />
            <Stat
              icon={sub.mode === "autopay" ? <Repeat className="h-4 w-4" /> : <Wallet className="h-4 w-4" />}
              label="Pays with"
              value={sub.mode === "autopay" ? "Autopay" : sub.mode === "wallet" ? "Wallet" : "—"}
            />
          </dl>

          {describeLimits(sub.plan.limits, sub.plan.isFree).length > 0 && (
            <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-border pt-4">
              {describeLimits(sub.plan.limits, sub.plan.isFree).map((l) => (
                <li key={l} className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <Check className="h-3.5 w-3.5 text-primary-600" />
                  {l}
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* Wallet */}
        <Card className="flex flex-col p-5">
          <div className="flex items-center gap-2 text-caption text-muted-foreground">
            <Wallet className="h-4 w-4" />
            Wallet balance
          </div>
          <p className="mt-2 text-3xl font-semibold tracking-tight text-foreground">{rupees(balance)}</p>
          {onWalletPlan && wallet?.renewalPricePaise ? (
            <div className="mt-2 text-sm">
              {sub.status !== "active" ? (
                <p className="text-destructive">Add {rupees(wallet.shortfallPaise ?? 0)} to restart your plan</p>
              ) : (wallet.shortfallPaise ?? 0) === 0 ? (
                <p className="text-muted-foreground">
                  Covers renewals until <span className="font-medium text-foreground">{formatDate(wallet.coveredUntil)}</span>
                </p>
              ) : sub.cancelAtPeriodEnd ? (
                <p className="text-muted-foreground">Nothing more will be deducted.</p>
              ) : isRenewalDueSoon(sub.currentPeriodEnd) ? (
                <p className="text-destructive">
                  Add {rupees(wallet.shortfallPaise ?? 0)} before {formatDate(sub.currentPeriodEnd)} to keep your plan running
                </p>
              ) : (
                <p className="text-muted-foreground">
                  Next renewal on <span className="font-medium text-foreground">{formatDate(sub.currentPeriodEnd)}</span>:{" "}
                  {rupees(wallet.renewalPricePaise)} from your wallet. We&apos;ll remind you a week before.
                </p>
              )}
            </div>
          ) : (
            <p className="mt-2 text-sm text-muted-foreground">
              {sub.mode === "autopay"
                ? "Not used while you're on autopay."
                : balance > 0
                  ? "Used towards the next plan you choose."
                  : "Add money when you choose a plan."}
            </p>
          )}
          <div className="flex-1" />
          {onWalletPlan && (
            <Button className="mt-4 w-full" onClick={openTopUp} disabled={busy}>
              Top up
            </Button>
          )}
        </Card>
      </div>

      {/* Plans */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-h3">Plans</h2>
          <div role="tablist" aria-label="Billing interval" className="inline-flex rounded-full border border-border p-1">
            {INTERVALS.map((i) => (
              <button
                key={i}
                role="tab"
                aria-selected={interval === i}
                onClick={() => setBillingInterval(i)}
                className={cn(
                  "rounded-full px-4 py-1.5 text-sm font-medium transition-colors focus-ring",
                  interval === i ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                )}
              >
                {INTERVAL_LABEL[i]}
                {discounts[i] > 0 && <span className="ml-1 text-xs opacity-80">−{discounts[i]}%</span>}
              </button>
            ))}
          </div>
        </div>

        <div className={cn("grid gap-4", (plansQuery.data?.plans.length ?? 0) <= 2 ? "md:grid-cols-2" : "md:grid-cols-3")}>
          {plansQuery.data?.plans.map((plan) => (
            <PlanCard
              key={plan.id}
              plan={plan}
              interval={interval}
              overview={overview}
              busy={busy}
              onWallet={(price) => choosePlanWithWallet(plan, price)}
              onAutopay={(price) => pay({ mode: "autopay", priceId: price.id }, `You're on ${plan.name} with autopay`)}
            />
          ))}
        </div>
        {!overview.autopayEnabled && (
          <p className="text-xs text-muted-foreground">
            Plans are paid from your wallet: top up whenever you like, and the price is deducted on each renewal date. Autopay is coming soon.
          </p>
        )}
      </section>

      {/* Wallet history */}
      <section className="space-y-3">
        <h2 className="text-h3">Wallet history</h2>
        <Card className="overflow-hidden">
          {txnsQuery.data && txnsQuery.data.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead className="text-right">Balance</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {txnsQuery.data.map((t) => (
                  <TableRow key={t.id}>
                    <TableCell className="whitespace-nowrap text-muted-foreground">{formatDate(t.createdAt)}</TableCell>
                    <TableCell>
                      <span className="font-medium text-foreground">
                        {t.reason === "topup" ? "Top-up" : t.reason === "plan_renewal" ? "Plan renewal" : "Adjustment"}
                      </span>
                      {t.note && <span className="ml-2 text-muted-foreground">{t.note}</span>}
                    </TableCell>
                    <TableCell
                      className={cn("text-right font-medium", t.type === "credit" ? "text-primary-700" : "text-foreground")}
                    >
                      {t.type === "credit" ? "+" : "−"}
                      {rupees(t.amountPaise)}
                    </TableCell>
                    <TableCell className="text-right text-muted-foreground">{rupees(t.balanceAfterPaise)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <p className="p-6 text-sm text-muted-foreground">No wallet activity yet.</p>
          )}
        </Card>
      </section>

      <TopUpModal
        request={topUp}
        busy={busy}
        onClose={() => !busy && setTopUp(null)}
        onPay={(amountPaise) =>
          pay(
            { mode: "wallet", priceId: topUp?.priceId, amountPaise },
            topUp?.priceId ? "Payment received. Your plan is active." : "Payment received. Wallet topped up."
          )
        }
        onUseBalance={() => topUp?.priceId && pay({ mode: "wallet", priceId: topUp.priceId }, "Your plan is active")}
      />

      <AlertDialog open={confirmCancel} onOpenChange={setConfirmCancel}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel your {sub.plan.name} plan?</AlertDialogTitle>
            <AlertDialogDescription>
              {sub.currentPeriodEnd
                ? `You keep ${sub.plan.name} until ${formatDate(sub.currentPeriodEnd)}, then move to Free. `
                : "You'll move to the Free plan. "}
              {sub.mode === "wallet" ? "Nothing more is deducted, and your wallet balance stays in your account." : "Autopay stops and you won't be charged again."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep plan</AlertDialogCancel>
            <AlertDialogAction onClick={() => cancelMutation.mutate()}>Cancel plan</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2.5">
      <span className="mt-0.5 text-muted-foreground">{icon}</span>
      <div className="min-w-0">
        <dt className="text-caption text-muted-foreground">{label}</dt>
        <dd className="text-sm font-medium text-foreground">{value}</dd>
      </div>
    </div>
  );
}

function StatusBanner({ overview, busy, onTopUp }: { overview: BillingOverview; busy: boolean; onTopUp: () => void }) {
  const { subscription: sub, wallet } = overview;
  if (sub.plan.isFree) return null;

  if (sub.mode === "wallet" && sub.status === "lapsed") {
    return (
      <Banner tone="danger" icon={<CircleSlash className="h-5 w-5" />}>
        <p className="font-semibold">Your {sub.plan.name} plan is paused</p>
        <p className="text-sm">
          Your account is on Free limits. Pay {rupees(wallet.shortfallPaise ?? 0)} to restart it today.
        </p>
        <Button size="sm" className="mt-2" onClick={onTopUp} disabled={busy}>
          Pay {rupees(wallet.minTopUpPaise ?? 0)}
        </Button>
      </Banner>
    );
  }
  if (sub.mode === "autopay" && sub.status === "past_due") {
    return (
      <Banner tone="danger" icon={<AlertTriangle className="h-5 w-5" />}>
        <p className="font-semibold">Your last payment failed</p>
        <p className="text-sm">
          Your account is on Free limits for now. We&apos;re retrying the payment, and your plan comes back as soon as it goes through.
        </p>
      </Banner>
    );
  }
  if (
    sub.mode === "wallet" &&
    sub.status === "active" &&
    !sub.cancelAtPeriodEnd &&
    (wallet.shortfallPaise ?? 0) > 0 &&
    isRenewalDueSoon(sub.currentPeriodEnd)
  ) {
    return (
      <Banner tone="warning" icon={<AlertTriangle className="h-5 w-5" />}>
        <p className="font-semibold">Top up before {formatDate(sub.currentPeriodEnd)}</p>
        <p className="text-sm">
          Minimum payment to keep your plan running: {rupees(wallet.shortfallPaise ?? 0)}.
        </p>
        <Button size="sm" className="mt-2" onClick={onTopUp} disabled={busy}>
          Pay {rupees(wallet.minTopUpPaise ?? 0)}
        </Button>
      </Banner>
    );
  }
  if (sub.cancelAtPeriodEnd && sub.currentPeriodEnd) {
    return (
      <Banner tone="info" icon={<CalendarClock className="h-5 w-5" />}>
        <p className="text-sm">
          Your {sub.plan.name} plan ends on {formatDate(sub.currentPeriodEnd)}. After that you&apos;ll be on Free.
        </p>
      </Banner>
    );
  }
  return null;
}

function Banner({
  tone,
  icon,
  children,
}: {
  tone: "danger" | "warning" | "info";
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div
      role="status"
      className={cn(
        "flex gap-3 rounded-lg border p-4",
        tone === "danger" && "border-red-200 bg-red-50 text-red-800",
        tone === "warning" && "border-yellow-200 bg-yellow-50 text-yellow-800",
        tone === "info" && "border-primary-200 bg-primary-50/60 text-primary-800"
      )}
    >
      <span className="mt-0.5 shrink-0">{icon}</span>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

function PlanCard({
  plan,
  interval,
  overview,
  busy,
  onWallet,
  onAutopay,
}: {
  plan: Plan;
  interval: BillingInterval;
  overview: BillingOverview;
  busy: boolean;
  onWallet: (price: PlanPrice) => void;
  onAutopay: (price: PlanPrice) => void;
}) {
  const sub = overview.subscription;
  const price = plan.prices.find((p) => p.interval === interval);
  const isCurrent = sub.plan.code === plan.code && (plan.isFree || sub.price?.interval === interval);
  const hasRunningPlan = !sub.plan.isFree && ["active", "past_due"].includes(sub.status);
  const limits = useMemo(() => describeLimits(plan.limits, plan.isFree), [plan.limits, plan.isFree]);

  return (
    <Card variant={isCurrent ? "highlight" : "default"} className="flex flex-col p-5">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-base font-semibold text-foreground">{plan.name}</h3>
        {isCurrent && <Badge variant="active">Current</Badge>}
      </div>
      <p className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
        {plan.isFree ? "₹0" : price ? rupees(price.amountPaise) : "—"}
        {price && <span className="ml-1 text-sm font-normal text-muted-foreground">{PER_INTERVAL[interval]}</span>}
      </p>
      {price && (
        <p className="text-xs text-muted-foreground">
          {rupees(exGst(price.amountPaise))} + 18% GST
        </p>
      )}
      {plan.isFree && <p className="text-caption text-muted-foreground">forever</p>}

      <ul className="mt-4 space-y-2">
        {limits.map((l) => (
          <li key={l} className="flex items-start gap-2 text-sm text-muted-foreground">
            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary-600" />
            {l}
          </li>
        ))}
      </ul>

      <div className="flex-1" />
      {!plan.isFree && price && !isCurrent && (
        <div className="mt-5 space-y-2">
          {hasRunningPlan ? (
            <p className="text-xs text-muted-foreground">Cancel your current plan to switch.</p>
          ) : (
            <>
              <Button className="w-full" onClick={() => onWallet(price)} disabled={busy}>
                <Wallet className="h-4 w-4" />
                Pay with wallet
              </Button>
              {price.modes.includes("autopay") && (
                <Button variant="outline" className="w-full" onClick={() => onAutopay(price)} disabled={busy}>
                  <Repeat className="h-4 w-4" />
                  Subscribe with autopay
                </Button>
              )}
              {overview.autopayEnabled && !price.modes.includes("autopay") && (
                <p className="text-xs text-muted-foreground">Autopay isn&apos;t available above ₹15,000.</p>
              )}
            </>
          )}
        </div>
      )}
    </Card>
  );
}
