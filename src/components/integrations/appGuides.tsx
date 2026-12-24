import Link from "next/link";
import { CodeBlock } from "@/components/ui/CodeBlock";
import { MCP_URL } from "@/lib/mcp";
import { ConnectorAddress } from "./ConnectorAddress";
import { SetupSteps, connectorMocks } from "./SetupSteps";

const EXAMPLES = [
  "How did my last campaign do?",
  "Add +91 98765 43210 to my VIP list",
  "Draft an order-shipped template",
  "Which templates are still waiting for approval?",
];

/** Get-started content for Claude (claude.ai and the desktop app). */
export function ClaudeGuide() {
  const mocks = connectorMocks("Claude");
  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h2 className="text-base font-semibold text-foreground">1. Copy your Squalto address</h2>
        <ConnectorAddress />
        <p className="text-xs text-muted-foreground">
          On Claude Team and Enterprise plans, an Owner may need to add Squalto for the whole organization first. The
          Free plan allows one custom connector.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-semibold text-foreground">2. Add it in Claude</h2>
        <SetupSteps
          steps={[
            { title: "Open Plugins", hint: "In claude.ai or the desktop app: Add, then Add custom connector", mock: mocks.addConnector },
            { title: "Paste the address", hint: "Use it as the Server URL", mock: mocks.pasteUrl },
            { title: "Name it Squalto", hint: "Then click Add", mock: mocks.nameIt },
            { title: "Connect and allow", hint: "Pick permissions and a number on the Squalto page", mock: mocks.allow },
          ]}
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-semibold text-foreground">3. Start chatting</h2>
        <div className="flex flex-wrap gap-2">
          {EXAMPLES.map((example) => (
            <span key={example} className="rounded-full border border-border bg-background px-3 py-1.5 text-sm text-foreground">
              &ldquo;{example}&rdquo;
            </span>
          ))}
        </div>
      </section>
    </div>
  );
}

/** Get-started content for other MCP clients (Claude Code, Cursor, …). */
export function McpClientsGuide() {
  const command = `claude mcp add --transport http squalto ${MCP_URL ?? "<squalto-mcp-url>"}`;
  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h2 className="text-base font-semibold text-foreground">Your Squalto MCP address</h2>
        <ConnectorAddress />
        <p className="text-xs text-muted-foreground">
          Works with any client that supports remote MCP servers over HTTP.
        </p>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="text-sm font-semibold text-foreground">Sign in with Squalto (recommended)</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Add the address in your client. It opens a Squalto page where you pick permissions and a WhatsApp number, the
            same as for Claude. For Claude Code:
          </p>
          <div className="mt-3">
            <CodeBlock code={command} lang="bash" />
          </div>
          <p className="mt-2 text-xs text-muted-foreground">Then run /mcp in Claude Code and choose Authenticate.</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="text-sm font-semibold text-foreground">Use an API key</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            For scripts and tools that can&apos;t open a browser. Create a key with <span className="font-medium text-foreground">Allow MCP access</span>{" "}
            and we&apos;ll show you the exact command, with the key filled in.
          </p>
          <Link
            href="/app/whatsapp/developers"
            className="mt-3 inline-flex text-sm font-medium text-primary hover:underline"
          >
            Create an API key →
          </Link>
        </div>
      </section>
    </div>
  );
}
