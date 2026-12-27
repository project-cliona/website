"use client";

import { useEffect, useMemo, useState } from "react";
import { Wallet } from "lucide-react";
import { Modal, ModalBody, ModalFooter, ModalHeader } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { cn } from "@/lib/utils";
import { rupees } from "./format";

export interface TopUpRequest {
  title: string;
  description: string;
  /** The plan price the minimum is measured against. */
  pricePaise: number;
  balancePaise: number;
  minPaise: number;
  /** Set when choosing a plan; undefined for a plain top-up. */
  priceId?: number;
}

/**
 * Amount picker for wallet top-ups. The minimum always brings the wallet up to
 * one full plan price; quick picks offer 3 and 6 renewals' worth.
 */
export function TopUpModal({
  request,
  busy,
  onClose,
  onPay,
  onUseBalance,
}: {
  request: TopUpRequest | null;
  busy: boolean;
  onClose: () => void;
  onPay: (amountPaise: number) => void;
  onUseBalance?: () => void;
}) {
  const [rupeesInput, setRupeesInput] = useState("");

  useEffect(() => {
    if (request) setRupeesInput(String(request.minPaise / 100));
  }, [request]);

  const picks = useMemo(() => {
    if (!request) return [];
    const list = [
      { label: "Minimum", paise: request.minPaise },
      { label: "3 renewals", paise: request.pricePaise * 3 },
      { label: "6 renewals", paise: request.pricePaise * 6 },
    ];
    return list.filter((p, i) => i === 0 || p.paise > request.minPaise);
  }, [request]);

  if (!request) return null;

  const amountPaise = Math.round(Number(rupeesInput || 0) * 100);
  const tooLow = amountPaise < request.minPaise;
  const balanceCovers = request.priceId !== undefined && request.balancePaise >= request.pricePaise;

  return (
    <Modal isOpen={Boolean(request)} onClose={onClose} size="md">
      <ModalHeader title={request.title} description={request.description} />
      <ModalBody className="space-y-5">
        <div className="flex items-center justify-between rounded-lg border border-border bg-muted/40 px-4 py-3">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Wallet className="h-4 w-4" />
            Current balance
          </div>
          <span className="text-sm font-semibold text-foreground">{rupees(request.balancePaise)}</span>
        </div>

        {balanceCovers && onUseBalance && (
          <div className="rounded-lg border border-primary-200 bg-primary-50/50 p-4">
            <p className="text-sm text-foreground">
              Your balance already covers this plan. Start it now using {rupees(request.pricePaise)} from your wallet.
            </p>
            <Button className="mt-3" onClick={onUseBalance} loading={busy}>
              Use wallet balance
            </Button>
          </div>
        )}

        <div>
          <label htmlFor="topup-amount" className="text-sm font-medium text-foreground">
            Amount to add
          </label>
          <div className="mt-2 flex flex-wrap gap-2">
            {picks.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => setRupeesInput(String(p.paise / 100))}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors focus-ring",
                  amountPaise === p.paise
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border text-muted-foreground hover:text-foreground"
                )}
              >
                {p.label} · {rupees(p.paise)}
              </button>
            ))}
          </div>
          <div className="mt-3 flex items-center gap-2">
            <span className="text-sm text-muted-foreground">₹</span>
            <Input
              id="topup-amount"
              type="number"
              inputMode="decimal"
              min={request.minPaise / 100}
              step="1"
              value={rupeesInput}
              onChange={(e) => setRupeesInput(e.target.value)}
              invalid={tooLow}
            />
          </div>
          <p className={cn("mt-1.5 text-xs", tooLow ? "text-destructive" : "text-muted-foreground")}>
            Minimum {rupees(request.minPaise)}, enough to cover one renewal of {rupees(request.pricePaise)}.
          </p>
        </div>

        <p className="text-xs leading-relaxed text-muted-foreground">
          Wallet balance is non-refundable and never expires. Your plan price is deducted from it on each renewal date.
        </p>
      </ModalBody>
      <ModalFooter>
        <Button variant="outline" onClick={onClose} disabled={busy}>
          Cancel
        </Button>
        <Button onClick={() => onPay(amountPaise)} disabled={tooLow || !amountPaise} loading={busy}>
          Pay {amountPaise ? rupees(amountPaise) : ""}
        </Button>
      </ModalFooter>
    </Modal>
  );
}
