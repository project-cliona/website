/**
 * One "opener" per payment gateway: opens its checkout and resolves with the
 * gateway's success payload, which is sent untouched to /billing/verify.
 * Adding a gateway = one function here + one entry in `openers`.
 */
import type { CheckoutPayload } from "@/lib/api/billing";

export class CheckoutClosedError extends Error {
  constructor() {
    super("Checkout closed");
  }
}

type RazorpayInstance = { open: () => void; on: (event: string, cb: (r: { error?: { description?: string } }) => void) => void };
declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance;
  }
}

const loadScript = (src: string) =>
  new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${src}"]`);
    if (existing?.dataset.loaded === "true") return resolve();
    const s = existing ?? document.createElement("script");
    s.src = src;
    s.async = true;
    s.onload = () => {
      s.dataset.loaded = "true";
      resolve();
    };
    s.onerror = () => reject(new Error("Couldn't load the payment window. Check your connection and try again."));
    if (!existing) document.body.appendChild(s);
  });

type Prefill = { name?: string; email?: string; contact?: string };
type Opener = (c: CheckoutPayload, prefill?: Prefill) => Promise<Record<string, string>>;

const openRazorpay: Opener = async (c, prefill) => {
  await loadScript("https://checkout.razorpay.com/v1/checkout.js");
  if (!window.Razorpay) throw new Error("Payment window failed to load");
  const Razorpay = window.Razorpay;

  return new Promise((resolve, reject) => {
    let settled = false;
    const rzp = new Razorpay({
      key: c.keyId,
      ...(c.subscriptionId
        ? { subscription_id: c.subscriptionId }
        : { order_id: c.orderId, amount: c.amountPaise, currency: "INR" }),
      name: "Squalto",
      description: (c.description as string) ?? "Squalto",
      prefill,
      theme: { color: "#4F46E5" },
      handler: (resp: Record<string, string>) => {
        settled = true;
        resolve(resp);
      },
      modal: {
        ondismiss: () => {
          if (!settled) reject(new CheckoutClosedError());
        },
      },
    });
    rzp.on("payment.failed", (r) => {
      // Razorpay keeps the window open so the customer can retry; just surface the reason.
      console.warn("Payment failed:", r.error?.description);
    });
    rzp.open();
  });
};

export const openers: Record<string, Opener> = {
  razorpay: openRazorpay,
};

export async function openCheckout(c: CheckoutPayload, prefill?: Prefill) {
  const opener = openers[c.provider];
  if (!opener) throw new Error(`Unsupported payment provider: ${c.provider}`);
  return opener(c, prefill);
}
