"use client";

import { Copy, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { MCP_URL } from "@/lib/mcp";
import { notify } from "@/lib/toast";

const STEPS = [
  "Copy the address above.",
  "In claude.ai or the Claude desktop app, open Plugins, then Add, then Add custom connector, and paste the address.",
  "Click Connect. A Squalto page opens: pick your WhatsApp number and what Claude may do, then click Allow access.",
  "Ask Claude about your campaigns, contacts and templates.",
];

const EXAMPLES = [
  "How did my last campaign do?",
  "Add +91 98765 43210 to my VIP list",
  "Draft an order-shipped template for me",
  "Which templates are still waiting for approval?",
];

async function copyAddress() {
  if (!MCP_URL) return;
  try {
    await navigator.clipboard.writeText(MCP_URL);
    notify.info("Address copied");
  } catch {
    notify.error(null, "Could not copy to clipboard");
  }
}

/** How to add Squalto to Claude as a custom connector. */
export function ClaudeConnectorCard() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#d97757]/10 text-[#c2410c]">
            <Sparkles className="h-5 w-5" />
          </span>
          <div>
            <CardTitle>Claude</CardTitle>
            <CardDescription>
              Manage contacts, templates and campaigns from Claude by chat.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-1.5">
          <Label htmlFor="mcp-url">Squalto connector address</Label>
          <Input
            id="mcp-url"
            readOnly
            value={MCP_URL ?? "Not configured"}
            className="font-mono text-xs"
            trailingSlot={
              <Button size="icon" variant="ghost" onClick={() => void copyAddress()} aria-label="Copy address" disabled={!MCP_URL}>
                <Copy className="h-4 w-4" />
              </Button>
            }
          />
        </div>

        <ol className="space-y-3">
          {STEPS.map((step, i) => (
            <li key={step} className="flex gap-3 text-sm text-foreground">
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary-50 text-xs font-semibold text-primary-700">
                {i + 1}
              </span>
              <span className="pt-0.5">{step}</span>
            </li>
          ))}
        </ol>

        <p className="rounded-lg bg-muted/60 px-3 py-2 text-xs text-muted-foreground">
          On Team and Enterprise plans an Owner may need to add Squalto for the whole organization
          first. The Free plan allows one custom connector.
        </p>

        <div>
          <p className="mb-2 text-caption text-muted-foreground">Try asking</p>
          <div className="flex flex-wrap gap-2">
            {EXAMPLES.map((example) => (
              <span key={example} className="rounded-full border border-border bg-background px-3 py-1 text-xs text-foreground">
                {example}
              </span>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
