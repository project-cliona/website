"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { MCP_URL } from "@/lib/mcp";
import { notify } from "@/lib/toast";

/** The Squalto MCP address with a copy button. */
export function ConnectorAddress() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    if (!MCP_URL) return;
    try {
      await navigator.clipboard.writeText(MCP_URL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      notify.error(null, "Could not copy to clipboard");
    }
  };
  return (
    <div className="flex items-center gap-2 rounded-xl border border-border bg-muted/40 p-1.5 pl-4">
      <code className="min-w-0 flex-1 truncate font-mono text-sm text-foreground">{MCP_URL ?? "Not configured"}</code>
      <button
        type="button"
        onClick={() => void copy()}
        disabled={!MCP_URL}
        className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-primary-600 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-700 disabled:opacity-50"
      >
        {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
        {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}
