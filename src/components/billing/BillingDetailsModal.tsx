"use client";

import { useEffect, useState } from "react";
import { Modal, ModalBody, ModalFooter, ModalHeader } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { cn } from "@/lib/utils";
import { getErrorMessage } from "@/lib/toast";
import type { BillingProfile } from "@/lib/api/billing";
import { GSTIN_PATTERN, GST_STATES, stateName } from "./gstStates";

const EMPTY: BillingProfile = {
  legalName: "",
  gstin: "",
  addressLine1: "",
  addressLine2: "",
  city: "",
  stateCode: "",
  pincode: "",
};

/**
 * Billing details for GST invoices. GSTIN is optional; when given, it must
 * match the chosen state (its first two digits are the state code).
 */
export function BillingDetailsModal({
  open,
  initial,
  saving,
  reason,
  onClose,
  onSave,
}: {
  open: boolean;
  initial: BillingProfile | null;
  saving: boolean;
  /** Shown when the form opens because a payment needs it. */
  reason?: string;
  onClose: () => void;
  onSave: (p: BillingProfile) => Promise<void>;
}) {
  const [form, setForm] = useState<BillingProfile>(EMPTY);
  const [touched, setTouched] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setForm({ ...EMPTY, ...(initial ?? {}), gstin: initial?.gstin ?? "", addressLine2: initial?.addressLine2 ?? "" });
      setTouched(false);
      setServerError(null);
    }
  }, [open, initial]);

  const set = (k: keyof BillingProfile) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    let v = e.target.value;
    if (k === "gstin") {
      v = v.toUpperCase().replace(/\s/g, "");
      // The GSTIN tells us the state: fill it in.
      const code = v.slice(0, 2);
      if (GSTIN_PATTERN.test(v) && GST_STATES.some((s) => s.code === code)) {
        setForm((f) => ({ ...f, gstin: v, stateCode: code }));
        return;
      }
    }
    if (k === "pincode") v = v.replace(/\D/g, "").slice(0, 6);
    setForm((f) => ({ ...f, [k]: v }));
  };

  const gstin = form.gstin?.trim() ?? "";
  const errors: Partial<Record<keyof BillingProfile, string>> = {};
  if (form.legalName.trim().length < 2) errors.legalName = "Enter the legal or business name";
  if (gstin && !GSTIN_PATTERN.test(gstin)) errors.gstin = "Enter a valid 15-character GSTIN";
  else if (gstin && gstin.slice(0, 2) !== form.stateCode && form.stateCode)
    errors.gstin = `This GSTIN is registered in ${stateName(gstin.slice(0, 2))}`;
  if (form.addressLine1.trim().length < 3) errors.addressLine1 = "Enter the address";
  if (form.city.trim().length < 2) errors.city = "Enter the city";
  if (!form.stateCode) errors.stateCode = "Choose a state";
  if (!/^[1-9][0-9]{5}$/.test(form.pincode)) errors.pincode = "Enter a 6-digit pincode";
  const valid = Object.keys(errors).length === 0;
  const show = (k: keyof BillingProfile) => (touched ? errors[k] : undefined);

  async function submit() {
    setTouched(true);
    setServerError(null);
    if (!valid) return;
    try {
      await onSave({
        ...form,
        legalName: form.legalName.trim(),
        gstin: gstin || null,
        addressLine2: form.addressLine2?.trim() || null,
      });
    } catch (e) {
      setServerError(getErrorMessage(e, "Couldn't save your billing details"));
    }
  }

  return (
    <Modal isOpen={open} onClose={() => !saving && onClose()} size="md">
      <ModalHeader
        title="Billing details"
        description={reason ?? "These appear on your GST invoices. Add your GSTIN to claim input tax credit."}
      />
      <ModalBody className="space-y-4">
        <Field label="Legal or business name" error={show("legalName")}>
          <Input value={form.legalName} onChange={set("legalName")} invalid={Boolean(show("legalName"))} autoComplete="organization" />
        </Field>
        <Field label="GSTIN (optional)" hint="Leave empty if you're not registered for GST." error={show("gstin")}>
          <Input
            value={form.gstin ?? ""}
            onChange={set("gstin")}
            invalid={Boolean(show("gstin"))}
            placeholder="27ABCDE1234F1Z5"
            maxLength={15}
            className="font-mono uppercase"
          />
        </Field>
        <Field label="Address" error={show("addressLine1")}>
          <Input value={form.addressLine1} onChange={set("addressLine1")} invalid={Boolean(show("addressLine1"))} autoComplete="address-line1" />
        </Field>
        <Field label="Address line 2 (optional)">
          <Input value={form.addressLine2 ?? ""} onChange={set("addressLine2")} autoComplete="address-line2" />
        </Field>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="City" error={show("city")}>
            <Input value={form.city} onChange={set("city")} invalid={Boolean(show("city"))} autoComplete="address-level2" />
          </Field>
          <Field label="Pincode" error={show("pincode")}>
            <Input
              value={form.pincode}
              onChange={set("pincode")}
              invalid={Boolean(show("pincode"))}
              inputMode="numeric"
              autoComplete="postal-code"
            />
          </Field>
        </div>
        <Field label="State" error={show("stateCode")}>
          <select
            value={form.stateCode}
            onChange={set("stateCode")}
            className={cn(
              "flex h-10 w-full rounded-md border bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2",
              show("stateCode") ? "border-destructive focus-visible:ring-destructive/30" : "border-input focus-visible:ring-primary/30"
            )}
          >
            <option value="">Choose a state</option>
            {GST_STATES.map((s) => (
              <option key={s.code} value={s.code}>
                {s.name}
              </option>
            ))}
          </select>
        </Field>
        {serverError && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{serverError}</p>}
      </ModalBody>
      <ModalFooter>
        <Button variant="outline" onClick={onClose} disabled={saving}>
          Cancel
        </Button>
        <Button onClick={submit} loading={saving}>
          Save details
        </Button>
      </ModalFooter>
    </Modal>
  );
}

function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-foreground">{label}</span>
      <div className="mt-1.5">{children}</div>
      {error ? (
        <span className="mt-1 block text-xs text-destructive">{error}</span>
      ) : hint ? (
        <span className="mt-1 block text-xs text-muted-foreground">{hint}</span>
      ) : null}
    </label>
  );
}
