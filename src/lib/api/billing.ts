import { apiClient, authenticatedApiClient } from "@/lib/axios";

export type BillingInterval = "month" | "quarter" | "year";
export type PayMode = "autopay" | "wallet";
export type SubscriptionMode = "free" | "autopay" | "wallet";
export type SubscriptionStatus =
  | "incomplete"
  | "active"
  | "past_due"
  | "unpaid"
  | "lapsed"
  | "canceled"
  | "completed";

export interface PlanPrice {
  id: number;
  interval: BillingInterval;
  amountPaise: number;
  modes: PayMode[];
}

export interface Plan {
  id: number;
  code: string;
  name: string;
  isFree: boolean;
  limits: Record<string, number | boolean>;
  prices: PlanPrice[];
}

export interface PlansResponse {
  autopayEnabled: boolean;
  plans: Plan[];
}

export interface BillingOverview {
  autopayEnabled: boolean;
  subscription: {
    mode: SubscriptionMode;
    status: SubscriptionStatus;
    plan: { id: number; code: string; name: string; isFree: boolean; limits: Record<string, number | boolean> };
    price: { id: number; interval: BillingInterval; amountPaise: number } | null;
    currentPeriodStart: string | null;
    currentPeriodEnd: string | null;
    cancelAtPeriodEnd: boolean;
  };
  wallet: {
    balancePaise: number;
    renewalPricePaise?: number;
    shortfallPaise?: number;
    minTopUpPaise?: number;
    coveredUntil?: string | null;
  };
}

export interface WalletTransaction {
  id: number;
  type: "credit" | "debit";
  amountPaise: number;
  balanceAfterPaise: number;
  reason: "topup" | "plan_renewal" | "adjustment";
  ref: string | null;
  note: string | null;
  createdAt: string;
}

/** What the browser needs to open the gateway's checkout. Shape depends on `provider`. */
export type CheckoutPayload = { provider: string } & Record<string, unknown>;

export type CheckoutResult = { checkout: CheckoutPayload } | { activated: true };

/** GET /api/v1/billing/plans (public) */
export const fetchPlans = async (): Promise<PlansResponse> => {
  const res = await apiClient().get("/billing/plans");
  return res.data.result;
};

/** GET /api/v1/billing/overview */
export const fetchBillingOverview = async (): Promise<BillingOverview> => {
  const res = await authenticatedApiClient().get("/billing/overview");
  return res.data.result;
};

/** GET /api/v1/billing/wallet/transactions */
export const fetchWalletTransactions = async (): Promise<WalletTransaction[]> => {
  const res = await authenticatedApiClient().get("/billing/wallet/transactions");
  return res.data.result;
};

/** POST /api/v1/billing/checkout */
export const createCheckout = async (body: {
  mode: PayMode;
  priceId?: number;
  amountPaise?: number;
}): Promise<CheckoutResult> => {
  const res = await authenticatedApiClient().post("/billing/checkout", body);
  return res.data.result;
};

/** POST /api/v1/billing/verify — the gateway's success payload, passed through untouched. */
export const verifyCheckout = async (provider: string, payload: Record<string, string>): Promise<BillingOverview> => {
  const res = await authenticatedApiClient().post("/billing/verify", { provider, payload });
  return res.data.result;
};

/** POST /api/v1/billing/cancel */
export const cancelPlan = async (): Promise<BillingOverview> => {
  const res = await authenticatedApiClient().post("/billing/cancel");
  return res.data.result;
};

/** POST /api/v1/billing/resume */
export const resumePlan = async (): Promise<BillingOverview> => {
  const res = await authenticatedApiClient().post("/billing/resume");
  return res.data.result;
};
